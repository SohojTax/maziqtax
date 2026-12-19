import hashlib
import json
import os
import re
import sys
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse

import fitz
import requests
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.abspath(__file__))
SOURCES_FILE = os.path.join(ROOT, "config", "sources.json")
SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}
MATCH = re.compile(
    r"(income.?tax|আয়কর|আয়কর|s\.?r\.?o\.?|এস\.?\s*আর\.?\s*ও|"
    r"finance act|অর্থ আইন|taxation|কর বিধি|কর প্রজ্ঞাপন|customs|vat|মূসক)",
    re.I,
)
DOCNO = re.compile(r"((?:S\.?R\.?O\.?|এস\.?\s*আর\.?\s*ও\.?)\s*(?:নং[-:]?\s*)?[\w/-]+)", re.I)
SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "MAZIQ-TAX-Intelligence/0.1 (official-publication-monitor)"})


def sb(method, path, payload=None, params=None):
    response = SESSION.request(
        method, f"{SUPABASE_URL}/rest/v1/{path}",
        headers=HEADERS, json=payload, params=params, timeout=35
    )
    response.raise_for_status()
    if response.text:
        return response.json()
    return None


def source_rows():
    return sb("GET", "mtie_sources", params={"select": "*", "active": "eq.true", "order": "name.asc"}) or []


def extract_pdf(url):
    r = SESSION.get(url, timeout=60)
    r.raise_for_status()
    if not r.content.startswith(b"%PDF"):
        return "", hashlib.sha256(r.content).hexdigest(), "unknown"
    digest = hashlib.sha256(r.content).hexdigest()
    doc = fitz.open(stream=r.content, filetype="pdf")
    text = "\n".join(page.get_text("text") for page in doc)
    return text[:500000], digest, "bn" if re.search(r"[\u0980-\u09ff]", text) else "en"


def candidate_links(source):
    r = SESSION.get(source["source_url"], timeout=35)
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "html.parser")
    found = {}
    for a in soup.select("a[href]"):
        label = " ".join(a.get_text(" ", strip=True).split())
        row = a.find_parent("tr")
        context = " ".join(row.get_text(" ", strip=True).split()) if row else ""
        href = urljoin(source["source_url"], a.get("href", ""))
        combined = f"{label} {context} {href}"
        if not MATCH.search(combined):
            continue
        if not label or len(label) < 4:
            label = context[:500] or "Official tax publication"
        if urlparse(href).scheme not in ("http", "https"):
            continue
        if href.rstrip("/") == source["source_url"].rstrip("/"):
            continue
        found[href] = label[:500]
    return found


def classify(title, url):
    s = f"{title} {url}".lower()
    if "sro" in s or "এস.আর" in s or "এস আর" in s:
        return "SRO"
    if "finance act" in s or "অর্থ আইন" in s:
        return "Finance Act"
    if "rule" in s or "বিধিমালা" in s:
        return "Rules"
    if "circular" in s or "পরিপত্র" in s:
        return "Circular"
    if "order" in s or "আদেশ" in s:
        return "Order"
    if "judgment" in s or "রায়" in s:
        return "Judgment"
    return "Other tax publication"


def notify_telegram(text):
    token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat = os.getenv("TELEGRAM_CHAT_ID")
    if not token or not chat:
        return
    r = SESSION.post(
        f"https://api.telegram.org/bot{token}/sendMessage",
        json={"chat_id": chat, "text": text, "disable_web_page_preview": True},
        timeout=20,
    )
    r.raise_for_status()


def notify_email(subject, body):
    key = os.getenv("RESEND_API_KEY")
    to = os.getenv("MTIE_EMAIL_TO")
    sender = os.getenv("MTIE_EMAIL_FROM")
    if not all((key, to, sender)):
        return
    r = SESSION.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        json={"from": sender, "to": [to], "subject": subject, "text": body},
        timeout=20,
    )
    r.raise_for_status()


def main():
    total = 0
    for source in source_rows():
        if not source.get("active"):
            continue
        try:
            links = candidate_links(source)
            for url, title in links.items():
                is_pdf = ".pdf" in url.lower()
                if is_pdf:
                    extracted, digest, language = extract_pdf(url)
                else:
                    # The page is recorded first; linked PDF discovery is handled by later source adapters.
                    extracted, digest, language = "", hashlib.sha256(url.encode()).hexdigest(), "unknown"

                exists = sb("GET", "mtie_documents", params={
                    "select": "id",
                    "source_id": f"eq.{source['id']}",
                    "content_hash": f"eq.{digest}",
                    "limit": "1",
                })
                if exists:
                    continue

                ref = DOCNO.search(title)
                row = {
                    "source_id": source["id"],
                    "title": title or "Untitled official publication",
                    "category": source.get("category", "other"),
                    "document_type": classify(title, url),
                    "reference_no": ref.group(1) if ref else None,
                    "source_url": url,
                    "content_hash": digest,
                    "language": language,
                    "extracted_text": extracted or None,
                    "workflow_status": "extracted" if extracted else "detected",
                    "first_seen_at": datetime.now(timezone.utc).isoformat(),
                    "last_seen_at": datetime.now(timezone.utc).isoformat(),
                }
                inserted = sb("POST", "mtie_documents", row)
                total += 1
                msg = (
                    "MAZIQ TAX — New official publication detected\n"
                    f"{title}\nType: {row['document_type']}\n"
                    f"Source: {url}\n"
                    "Status: Detected; legal analysis/review pending."
                )
                notify_telegram(msg)
                notify_email("MAZIQ TAX: New tax publication detected", msg)
        except Exception as exc:
            print(f"[SOURCE ERROR] {source.get('name')}: {exc}", file=sys.stderr)
            # Do not stop other official sources when one site is unavailable.
    print(f"Collector finished. New records: {total}")


if __name__ == "__main__":
    main()
