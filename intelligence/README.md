# MAZIQ TAX Intelligence Engine (MTIE)

An isolated legal-publication monitoring and intelligence module for MAZIQ TAX. The existing public website and tax calculator remain unchanged.

## Architecture

- **Existing website:** Cloudflare Pages static site at https://maziqtax.pages.dev
- **Dashboard:** static bilingual dashboard under `intelligence/`, served by the existing Pages project.
- **Database:** Supabase Postgres (Free tier for MVP).
- **Scheduler/collector:** GitHub Actions scheduled workflow (15-minute target; schedules are best-effort, not a real-time SLA).
- **Document processing:** Python, requests, BeautifulSoup, PyMuPDF; OCR added for scanned PDFs.
- **AI analysis:** provider adapter; AI output is always a draft until a human approves it.
- **Notifications:** Telegram Bot API + Resend email API.
- **Secrets:** GitHub Actions secrets for collector/notification credentials; Supabase service-role key is never exposed to browser code.

## Coverage

Income Tax, VAT, Customs, Finance Acts, Ordinances, Rules, SROs, NBR circulars/general orders/notifications, budget documents, tax-related judgments, and relevant tax treaties.

The source registry must contain only official or primary sources. Each source is reviewed before activation. The collector records the source URL, first-seen time, publication date (when available), content hash, and collection status.

## Publication lifecycle

`detected -> extracted -> analysis_draft -> needs_review -> approved/rejected`

- Original official source URL and extracted source text are preserved.
- Duplicate detection uses a SHA-256 content hash and source identifier.
- A changed document creates a new version; it does not overwrite the earlier version.
- Notifications distinguish **newly detected** from **legally reviewed**.
- Only approved analysis is displayed as legal guidance. Drafts are clearly labelled and are not pushed as definitive legal conclusions.

## Free-tier deployment

1. Create a Supabase project and run `supabase/schema.sql`.
2. Add GitHub repository secrets listed in `.env.example`.
3. Add official source URLs to `config/sources.json`; validate each source manually.
4. Enable the scheduled workflow in GitHub Actions.
5. Create a Telegram bot and set the chat ID.
6. Verify a sending domain with Resend before enabling email notifications.
7. Deploy the dashboard with the existing Cloudflare Pages project.

### Free-tier caveats

- Supabase Free currently provides a 500 MB database and 1 GB file storage, but projects may pause after a week of low activity. It has no automatic backups on Free. Do not treat it as the only archive of original legal documents.
- GitHub scheduled workflows can be delayed and are best-effort. The 15-minute interval is a target, not an instant-alert guarantee; public-repository scheduled workflows may be disabled after 60 days without repository activity.
- Resend Free currently lists 3,000 emails/month and 100/day. Quotas and verification requirements can change.
- Cloudflare Workers Free currently lists 100,000 requests/day and 5 Cron Triggers/account. This MVP uses GitHub Actions for collection to avoid a Worker CPU limit on large PDF parsing.

## Security

- Never commit API keys, bot tokens, service-role keys, SMTP passwords, or private tax/client documents.
- Browser code may use only a Supabase publishable/anon key with Row Level Security.
- Collector uses the Supabase service-role key only in GitHub Actions.
- RLS restricts public dashboard reads to approved records.
- Admin review and approval require authenticated access; do not expose review actions to anonymous visitors.

## Current implementation status

Phase 0: repository isolation, architecture and database schema.
Phase 1: Supabase setup, source validation and first collector.
Phase 2: extraction, deduplication, analysis drafts and review workflow.
Phase 3: dashboard, Telegram/email delivery and monitoring.
Phase 4: VAT/Customs/judgments expansion and legal version comparison.

No claim of complete or live monitoring should be made until source coverage, scheduler, database, and notifications pass end-to-end tests.
