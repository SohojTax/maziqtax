# MAZIQ TAX v2.0 Premium

Bilingual (Bangla/English), responsive static website for MAZIQ TAX.

## Run locally
Run through a local static server because the tools load JSON data with `fetch()`. No build step, backend, database or package manager is required:
- Python: `python -m http.server 8000`
- Then open `http://localhost:8000`

## Included
- Premium responsive home page
- Services and pricing inquiry page
- Bangla/English language toggle
- Profession-based document checklist, LocalStorage save and print
- Browser-local My Tax Prep Space (not an online account)
- WhatsApp inquiry builder (visitor must send message)
- Tax Knowledge Center with JSON article index and search
- Interactive FAQ
- Basic SEO metadata, Open Graph, Schema.org JSON-LD, robots.txt, sitemap.xml
- Privacy Policy, Disclaimer, 404 page

## Individual Income Tax Calculator
The Tax Calculator supports standard-rate individual income estimates for Tax Years 2026–2027 and 2027–2028. The rule data is based on the NBR Income Tax Guide 2026–2027 and Finance Act 2026 (Act No. 96 of 2026). It includes taxpayer-category thresholds, ordinary slab tax, minimum tax, the standard investment rebate formula, basic net-wealth surcharge bands, TDS/TCS and advance-tax credits.

**Important scope limits:** This is an indicative standard-rate calculator, not a complete return-preparation engine. It does not calculate special/final-rate income, capital gains with special rates, source-specific minimum tax, turnover tax, partnership averaging relief, environmental surcharge, motor-vehicle advance tax, late-filing additional tax or every exemption/deduction calculation. Users must enter legally determined taxable net income by head and legally eligible investment totals. Where unsupported income/tax regimes apply, the calculator stops and asks the user to obtain a professional computation.

The JSON rule sets include legal source links and effective dates. See `TAX_CALCULATOR_LEGAL_NOTES.md` for scope, source references, limitations and maintenance checks. Review the current Income Tax Act 2023, Finance Act and applicable SROs before filing; update the rule set whenever legislation changes.

## Before publishing
1. The intended Cloudflare Pages URL is `https://maziqtax.pages.dev`. It becomes active only after the Pages project is created and deployed; Cloudflare must confirm that the project name is available. If the final URL changes, update `robots.txt` and `sitemap.xml`.
2. Verify contact details and credential wording.
3. Confirm current service scope, fees and all tax/legal content.
4. Review the Privacy Policy and Disclaimer.
5. Add a real office address only if you want to publish one.
6. Google Fonts require internet access; system fallbacks are included.

## Important limitations
- No backend, server, database, authentication, cloud sync or secure document upload.
- Browser-local checklist/drafts stay on that device/browser and may be lost when browser data is cleared.
- WhatsApp forms open a pre-filled message; the visitor must press Send.
- Do not enter sensitive tax, identity, banking or authentication information into LocalStorage tools.
