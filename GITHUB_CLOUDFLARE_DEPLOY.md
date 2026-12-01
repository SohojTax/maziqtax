# GitHub + Cloudflare Pages deployment

## 1. Upload to GitHub
1. Extract `MAZIQ_TAX_v2_Premium.zip`.
2. Open the extracted `MAZIQ_TAX_v2_Premium` folder.
3. Select **everything inside that folder** (including `index.html`, `assets`, `data`, `pages`, `articles`, `tools`, and the other root files). Do not upload the ZIP itself and do not upload only the outer folder.
4. In the `SohojTax/maziqtax` GitHub repository, choose **Add file → Upload files**.
5. Drag the selected contents into the upload area and click **Commit changes**.
6. Confirm that `index.html` appears directly in the repository root, alongside `assets/` and `data/`.

## 2. Deploy with Cloudflare Pages
1. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git**.
2. Select the GitHub repository `SohojTax/maziqtax`.
3. Use these settings:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `/` (repository root; if Cloudflare requires a relative value, use `.`)
4. Save and deploy.
5. The intended project name / URL is `maziqtax` / `https://maziqtax.pages.dev`, subject to Cloudflare name availability.

## 3. Important checks
- Open the deployed home page and test Bengali/English toggle, service pages, FAQ, document checklist, inquiry WhatsApp link, knowledge articles and tax estimator.
- The site is static. The client preparation space saves only in the visitor's own browser; it is not a secure online account and does not upload documents.
- The calculator is an indicative standard-rate estimate with documented exclusions. Do not use it as a complete return-preparation or legal computation for unsupported cases. Review `TAX_CALCULATOR_LEGAL_NOTES.md` before relying on tax calculations.
- Verify legal rules, tax-year applicability, contact details, privacy and disclaimer before public launch.
