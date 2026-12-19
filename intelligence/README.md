# MAZIQ TAX Intelligence Engine (MTIE)

A separate monitoring module for official Bangladesh tax and legal publications. The existing MAZIQ TAX website and tax calculator are not modified by this module.

## Current MVP architecture

- **Website/dashboard:** static dashboard at `/intelligence/`, intended for the existing Cloudflare Pages deployment.
- **Database:** Supabase Postgres.
- **Scheduler:** GitHub Actions, configured for a 15-minute target; scheduled runs are best-effort and may be delayed.
- **Collector:** Python requests + BeautifulSoup + PyMuPDF.
- **Notifications:** optional Telegram Bot API and Resend email.
- **Browser security:** dashboard uses only the Supabase publishable key; collector uses the service-role key through GitHub Actions secrets.

## Intended coverage

Income Tax, VAT, Customs, Finance Acts, Ordinances, Rules, SROs, NBR circulars/general orders/notifications, budget documents, tax-related judgments, and relevant tax treaties.

Coverage is not complete yet. Only sources explicitly inserted into `mtie_sources` and marked active are monitored. Every source URL and page structure must be checked before activation.

## What the current collector does

1. Reads active source rows from Supabase.
2. Scans each source page for links whose visible text, table context, or URL contains tax-related terms.
3. Downloads candidate HTML/PDF documents and extracts text from HTML and text-based PDFs.
4. Computes a SHA-256 hash and skips an exact duplicate for the same source.
5. Inserts newly detected documents into `mtie_documents`.
6. Sends optional detection alerts through Telegram and/or email.

## Important limitations

- Scanned-PDF OCR is **not implemented**.
- AI summaries, legal analysis, tax-year impact analysis, effective-date verification, and human approval workflow are **not implemented**.
- The collector does not yet maintain document version history or reliably extract official publication/effective dates.
- Source-page layouts and candidate matching require source-by-source testing; false positives and missed links are possible.
- Notification delivery is best-effort. Delivery logs and automatic retry queues are not implemented.
- The dashboard displays only records whose document status is manually set to `approved`. No public legal conclusion should be inferred from a detected/extracted record.

## Security

- Never commit API keys, bot tokens, service-role keys, or private taxpayer/client documents.
- Never put the Supabase service-role key in browser code.
- Keep Row Level Security enabled. The publishable key is safe for browser use only with correctly configured RLS.
- Legal updates must be checked against the original Gazette/official source and reviewed by a qualified human before being presented as legal guidance.

## Deployment sequence

1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Run `supabase/seed_sources.sql` if the seed URLs are still valid and not already inserted.
3. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as GitHub Actions repository secrets.
4. Add Telegram/Resend secrets only after configuring those services.
5. Manually test each source with `active=false` first; activate only after its listing page and extracted candidates have been reviewed.
6. Run the workflow manually from GitHub Actions and inspect the logs before enabling unattended monitoring.
7. Confirm the Cloudflare Pages build publishes the `intelligence/` folder at `/intelligence/`.

## Current status

This is an early detection prototype, not a complete tax-law intelligence service. Do not describe it as live, comprehensive, AI-analysed, OCR-enabled, or legally verified until those capabilities have been implemented and end-to-end tested.
