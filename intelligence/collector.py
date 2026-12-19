import hashlib
import os
import re
import sys
import time
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse

import fitz
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from bs4 import BeautifulSoup

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
# Use the Supabase secret API key only in the apikey header.
# Do not send it as Authorization: Bearer; it is not a JWT.
HEADERS = {
    "apikey": SUPABASE_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}
MATCH = re.compile(
    r"(income.?tax|আয়কর|আয়কর|s\.?r\.?o\.?|এস\.?\s*আর\.?\s*ও|"
    r"finance act|অর্থ আইন|taxation|কর বিধি|কর প্রজ্ঞাপন|customs|vat|মূসক)",
    re.I,
)
DOCNO = re.compile(
    r"((?:S\.?R\.?O\.?|এস\.?\s*আর\.?\s*ও\.?)\s*(?:(?:No\.?|নং)\s*[-:]?\s*)?[\w/-]+)",
    re.I,
)
SESSION = requests.Session()
RETRY_POLICY = Retry(
    total=3,
    connect=3,
    read=2,
    backoff_factor=1.0,
    status_forcelist=(429, 500, 502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527),
    allowed_methods=frozenset(["GET"]),
    respect_retry_after_header=True,
)
SESSION.mount("https://", HTTPAdapter(max_retries=RETRY_POLICY))
SESSION.mount("http://", HTTPAdapter(max_retries=RETRY_POLICY))
SESSION.headers.update({
    "User-Agent": "MAZIQ-TAX-Intelligence/0.2 (+https://maziqtax.pages.dev)"
})


def sb(method, path, payload=None, params=None):
    response = SESSION.request(
        method,
        f"{SUPABASE_URL}/rest/v1/{path}",
        headers=HEADERS,
        json=payload,
        params=params,
        timeout=(8, 20),
    )
    try:
        response.raise_for_status()
    except requests.HTTPError as exc:
        detail = response.text[:1200].replace("\\n", " ")
        raise RuntimeError(
            f"Supabase {method} /{path} failed "
            f"({response.status_code}): {detail}"
        ) from exc
    return response.json() if response.text else None


def source_rows():
    return sb(
        "GET",
        "mtie_sources",
        params={"select": "*", "active": "eq.true", "order": "name.asc"},
    ) or []


def extract_document(url):
    response = SESSION.get(url, timeout=(8, 25))
    response.raise_for_status()
    raw = response.content
    digest = hashlib.sha256(raw).hexdigest()
    content_type = response.headers.get("Content-Type", "").lower()
    is_pdf = raw.startswith(b"%PDF") or "application/pdf" in content_type or urlparse(url).path.lower().endswith(".pdf")

    if is_pdf:
        if not raw.startswith(b"%PDF"):
            raise ValueError("URL was identified as PDF but response is not a PDF file")
        with fitz.open(stream=raw, filetype="pdf") as pdf:
            extracted = "\n".join(page.get_text("text") for page in pdf)
        # PostgreSQL text cannot contain NUL characters; remove them before storage.
        extracted = extracted.replace("\x00", "")
        language = "bn" if re.search(r"[\u0980-\u09ff]", extracted) else "en"
        return extracted[:500000], digest, language, "pdf"

    soup = BeautifulSoup(raw, "html.parser")
    for node in soup(["script", "style", "noscript", "nav", "footer"]):
        node.decompose()
    extracted = " ".join(soup.get_text(" ", strip=True).split())
    language = "bn" if re.search(r"[\u0980-\u09ff]", extracted) else "en"
    return extracted[:500000], digest, language, "html"


def candidate_links(source):
    source_name = source.get("name", "").lower()
    source_url = source["source_url"]

    # BG Press legacy archive adapter. The weekly and extraordinary archive
    # expose paginated volume/year/month pages; follow only known Gazette paths.
    if "bg press" in source_name and (
        "weekly" in source_name or "extraordinary" in source_name
    ):
        root_host = urlparse(source_url).netloc.lower()
        queue = [(source_url, 0)]
        visited = set()
        found = {}
        max_pages = 6

        while queue and len(visited) < max_pages:
            page_url, depth = queue.pop(0)
            if page_url in visited:
                continue
            visited.add(page_url)

            response = SESSION.get(page_url, timeout=(8, 20))
            response.raise_for_status()
            soup = BeautifulSoup(response.text, "html.parser")

            for anchor in soup.select("a[href]"):
                label = " ".join(anchor.get_text(" ", strip=True).split())
                row = anchor.find_parent("tr")
                context = " ".join(row.get_text(" ", strip=True).split()) if row else ""
                href = urljoin(page_url, anchor.get("href", "").strip())
                parsed = urlparse(href)
                if parsed.scheme not in ("http", "https"):
                    continue
                if parsed.netloc.lower() not in (root_host, "www.dpp.gov.bd", "dpp.gov.bd"):
                    continue
                if href.split("#")[0].rstrip("/") == page_url.split("#")[0].rstrip("/"):
                    continue

                path = parsed.path.lower()
                title = (label if len(label) >= 4 else context or "BG Press Gazette")[:500]
                is_pdf = path.endswith(".pdf") or ".pdf/" in path
                is_gazette_detail = any(token in path for token in (
                    "get_gazette_part",
                    "extraordinary_gazettes_month_wise",
                    "extraordinary_gazettes/",
                    "weekly_gazettes/",
                ))
                is_pagination = bool(re.search(r"/(?:page|publication_date)/\d+/?$", path))

                if is_pdf:
                    # Exclude routine personnel notices from the tax-law feed.
                    if re.search(
                        r"(appointment|promotion|transfer|posting|recruitment|"
                        r"নিয়োগ|নিয়োগ|পদোন্নতি|বদলি|প্রেষণ|কর্মকর্তা-কর্মচারী)",
                        title,
                        re.I,
                    ):
                        continue
                    found[href] = title
                elif depth < 3 and (is_gazette_detail or is_pagination):
                    if href not in visited and all(item[0] != href for item in queue):
                        queue.append((href, depth + 1))

        return found

    # The post-1-July-2017 Gazette search portal requires office/memo/date
    # search inputs. Do not pretend a generic crawler can enumerate its results.
    if "bg press" in source_name and "search portal" in source_name:
        print(
            "[SOURCE NOTE] BG Press search portal requires structured search "
            "inputs; automated enumeration is not enabled yet."
        )
        return {}

    response = SESSION.get(source_url, timeout=(8, 20))
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")
    found = {}
    is_income_tax_publications = "income tax publications" in source_name
    is_income_tax_sros = "income tax sros" in source_name

    for anchor in soup.select("a[href]"):
        label = " ".join(anchor.get_text(" ", strip=True).split())
        row = anchor.find_parent("tr")
        context = " ".join(row.get_text(" ", strip=True).split()) if row else ""
        href = urljoin(source_url, anchor.get("href", "").strip())
        if urlparse(href).scheme not in ("http", "https"):
            continue
        if href.rstrip("/") == source_url.rstrip("/"):
            continue

        combined = f"{label} {context} {href}"
        parsed_path = urlparse(href).path.lower()
        is_pdf = parsed_path.endswith(".pdf") or ".pdf/" in parsed_path

        # NBR pages contain global navigation and cross-tax links. Restrict
        # each feed to its own upload directory and subject-specific documents.
        path_lower = parsed_path
        if is_income_tax_publications:
            if not is_pdf or "/uploads/publications/" not in path_lower:
                continue
            # Keep legal/tax-policy publications; exclude routine
            # administrative jurisdiction and audit-selection lists.
            if re.search(
                r"(bin_holder|sample|স্যাম্পল|পরিক্ষা|পরীক্ষা|অধিক্ষেত্র|কর অঞ্চল|"
                r"jurisdiction|audit.?selection|অডিটভুক্ত)",
                combined, re.I
            ):
                continue
            if not re.search(
                r"(income.?tax|direct.?tax|tax.?expenditure|দানকর|উৎসে কর|আয়কর|আয়কর)",
                combined, re.I
            ):
                continue
        elif is_income_tax_sros:
            if not is_pdf or "/uploads/sros/" not in path_lower:
                continue
            if re.search(r"(vat|customs|excise|মূসক|শুল্ক|আবগারি)", combined, re.I):
                continue
            if not re.search(
                r"(income.?tax|aykor|ain.?aykor|আয়কর|আয়কর|কর)",
                combined, re.I
            ):
                continue
        elif "bg press" in source_name and not is_pdf:
            continue
        elif not MATCH.search(combined):
            continue

        title = label if len(label) >= 4 else context[:500]
        if not title:
            title = "Official tax publication"
        found[href] = title[:500]

    return found


def classify(title, url):
    value = f"{title} {url}".lower()
    if re.search(r"s\.?r\.?o\.?|এস\.?\s*আর", value):
        return "SRO"
    if "finance act" in value or "অর্থ আইন" in value:
        return "Finance Act"
    if "ordinance" in value or "অধ্যাদেশ" in value:
        return "Ordinance"
    if "rule" in value or "বিধিমালা" in value or "বিধি" in value:
        return "Rules"
    if "circular" in value or "পরিপত্র" in value:
        return "Circular"
    if "order" in value or "আদেশ" in value:
        return "Order"
    if "judgment" in value or "রায়" in value or "রায়" in value:
        return "Judgment"
    return "Other tax publication"


def classify_scope(title, url, document_type):
    value = f"{title} {url}".lower()

    # Reference material: handbooks, guides, explanatory reports and drafts.
    reference_terms = (
        r"(nirdeshika|নির্দেশিকা|সহায়িকা|সহায়িকা|tax.?expenditure|"
        r"direct.?tax.?expenditure|income.?tax.?at.?a.?glance|"
        r"guideline.*return|return.*guideline|information.?about.?tds|"
        r"budget.?implementation.?plan|draft.?direct.?tax.?code)"
    )
    if document_type not in ("SRO", "Finance Act", "Ordinance", "Rules", "Circular", "Order", "Judgment"):
        if re.search(reference_terms, value, re.I):
            return "historical_reference"
        year_tokens = re.findall(r"(?:19|20)\\d{2}", value)
        if year_tokens and max(map(int, year_tokens)) <= 2023:
            return "historical_reference"

    # Administrative material is retained separately, not presented as tax-law change.
    if re.search(
        r"(অধিক্ষেত্র|কর অঞ্চল|jurisdiction|audit.?selection|অডিটভুক্ত|"
        r"appointment|promotion|transfer|posting|recruitment|নিয়োগ|নিয়োগ|বদলি|পদোন্নতি)",
        value,
        re.I,
    ):
        return "administrative_notice"

    return "new_legal_update"


def send_notifications(title, document_type, url):
    message = (
        "MAZIQ TAX — New official publication detected\n"
        f"{title}\nType: {document_type}\nSource: {url}\n"
        "Status: Detection only; legal analysis and human review pending."
    )
    token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat = os.getenv("TELEGRAM_CHAT_ID")
    if token and chat:
        try:
            response = SESSION.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={"chat_id": chat, "text": message, "disable_web_page_preview": True},
                timeout=20,
            )
            response.raise_for_status()
        except Exception as exc:
            print(f"[TELEGRAM ERROR] {exc}", file=sys.stderr)

    api_key = os.getenv("RESEND_API_KEY")
    recipient = os.getenv("MTIE_EMAIL_TO")
    sender = os.getenv("MTIE_EMAIL_FROM")
    if api_key and recipient and sender:
        try:
            response = SESSION.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "from": sender,
                    "to": [recipient],
                    "subject": "MAZIQ TAX: New tax publication detected",
                    "text": message,
                },
                timeout=20,
            )
            response.raise_for_status()
        except Exception as exc:
            print(f"[EMAIL ERROR] {exc}", file=sys.stderr)


def update_source_status(source_id, status, error=None):
    try:
        sb(
            "PATCH",
            "mtie_sources",
            payload={
                "last_checked_at": datetime.now(timezone.utc).isoformat(),
                "last_status": status,
                "last_error": (str(error)[:1000] if error else None),
            },
            params={"id": f"eq.{source_id}"},
        )
    except Exception as exc:
        print(f"[STATUS ERROR] Could not update source status: {exc}", file=sys.stderr)


def main():
    started = time.monotonic()
    total = 0
    processed_urls = set()
    max_total_documents = 24
    max_runtime_seconds = 7 * 60
    sources = source_rows()
    print(f"Active sources: {len(sources)}")

    for source in sources:
        if total >= max_total_documents or time.monotonic() - started >= max_runtime_seconds:
            print("[LIMIT] Global document/time budget reached.")
            break

        try:
            links = candidate_links(source)
            is_bgpress = "bg press" in source.get("name", "").lower()
            per_source_limit = 5 if is_bgpress else 10
            print(
                f"[SOURCE] {source['name']}: {len(links)} candidate links "
                f"(processing max {per_source_limit})"
            )

            processed_for_source = 0
            for url, title in links.items():
                if total >= max_total_documents or time.monotonic() - started >= max_runtime_seconds:
                    print("[LIMIT] Global document/time budget reached.")
                    break
                if url in processed_urls:
                    continue
                if processed_for_source >= per_source_limit:
                    print(f"[LIMIT] Source limit reached for {source['name']}")
                    break

                processed_urls.add(url)
                try:
                    # Skip URLs already stored so older links do not consume the
                    # per-source quota on every scheduled run.
                    existing_url = sb(
                        "GET",
                        "mtie_documents",
                        params={
                            "select": "id",
                            "source_id": f"eq.{source['id']}",
                            "source_url": f"eq.{url}",
                            "limit": "1",
                        },
                    )
                    if existing_url:
                        continue

                    extracted, digest, language, file_type = extract_document(url)
                    existing_hash = sb(
                        "GET",
                        "mtie_documents",
                        params={
                            "select": "id",
                            "source_id": f"eq.{source['id']}",
                            "content_hash": f"eq.{digest}",
                            "limit": "1",
                        },
                    )
                    if existing_hash:
                        continue

                    processed_for_source += 1
                    reference = DOCNO.search(title)
                    now = datetime.now(timezone.utc).isoformat()
                    row = {
                        "source_id": source["id"],
                        "title": title,
                        "category": source.get("category", "other"),
                        "document_type": classify(title, url),
                        "record_scope": classify_scope(title, url, classify(title, url)),
                        "reference_no": reference.group(1) if reference else None,
                        "source_url": url,
                        "content_hash": digest,
                        "language": language,
                        "extracted_text": extracted or None,
                        "workflow_status": "extracted" if extracted else "detected",
                        "first_seen_at": now,
                        "last_seen_at": now,
                    }
                    sb("POST", "mtie_documents", row)
                    total += 1
                    send_notifications(title, row["document_type"], url)
                    print(f"[NEW] {file_type}: {title}")

                except Exception as exc:
                    print(f"[DOCUMENT ERROR] {url}: {exc}", file=sys.stderr)

            update_source_status(source["id"], "success")

        except Exception as exc:
            print(f"[SOURCE ERROR] {source.get('name')}: {exc}", file=sys.stderr)
            update_source_status(source["id"], "error", exc)

    print(f"Collector finished. New records: {total}")

if __name__ == "__main__":
    main()
