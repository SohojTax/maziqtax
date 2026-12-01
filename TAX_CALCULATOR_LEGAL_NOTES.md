# MAZIQ TAX — Individual Income Tax Calculator Legal Notes

Last reviewed: 1 December 2026  
Jurisdiction: Bangladesh  
Coverage: Standard-rate individual taxpayer estimate for Tax Years 2026–2027 and 2027–2028.

## Primary sources consulted

1. National Board of Revenue (NBR), **আয়কর নির্দেশিকা ২০২৬–২০২৭**, published September 2026:  
   https://www.taxeszone17.gov.bd/upload/4ddcbd905c702fd28f048348d2c2338e.pdf
2. **Finance Act 2026 (Act No. 96 of 2026)**, Bangladesh Gazette, 30 June 2026:  
   https://www.taxeszone9dhaka.gov.bd/uploads/Finance_Act_2026_1786177371_0.pdf
3. NBR Income Tax Acts and regulations index:  
   https://nbr.gov.bd/regulations/acts/income-tax-acts/eng/eng
4. NBR Income Tax publications:  
   https://nbr.gov.bd/publications/income-tax/eng

## Implemented standard calculation features

- Individual taxpayer thresholds for general, female/age 65+, third-gender/person with disability, and gazetted war-wounded freedom fighter/July Warrior categories.
- Additional threshold for eligible parent/legal guardian for each disabled child/dependent (claimant declaration required).
- Standard progressive slab rates for Tax Years 2026–2027 and 2027–2028.
- Minimum tax: BDT 5,000; BDT 1,000 for a qualifying new taxpayer, where income exceeds the applicable tax-free threshold.
- Investment rebate formula: the lowest of 3% of qualifying income, 10% of eligible investment/expense, and BDT 750,000.
- Basic individual surcharge bands based on declared net wealth and the specified multiple-motor-vehicle / house-area tests.
- Credit for user-entered TDS/TCS and advance/self-paid tax.

## Important boundaries

This is not a complete tax return engine and does not replace the computation of taxable income under each head. Users must enter the legally determined **taxable net income** for each supported head, not gross receipts. The eligible investment figure must already reflect the statutory eligible categories, caps, conditions and evidence.

The current version does not compute:

- Special-rate or final-tax income, including capital gains/dividend cases requiring separate treatment.
- Source-specific minimum tax, turnover tax or business-specific gross-receipt tax.
- Partnership/association income averaging relief.
- Environmental surcharge or motor-vehicle advance tax.
- Late-filing additional tax, return-filing incentive/penalty, interest, or every return-specific adjustment.
- Every exemption, deduction, disallowance, withholding-credit limitation, or later SRO/administrative amendment.

Where a user flags special-rate income, partnership income, turnover/source minimum tax, or non-resident foreign taxpayer status, the calculator stops instead of showing a misleading result.

## Rule maintenance

All configured values are stored in `data/tax-rules.json`. Before adding a new tax year or changing an existing one:

1. Check the enacted Finance Act and Gazette, not only the budget speech or draft proposal.
2. Check the latest NBR individual tax guide, Income Tax Act 2023 amendments, relevant SROs, rules and effective dates.
3. Verify thresholds, slabs, minimum tax, rebate, surcharge, special rates and transition rules independently.
4. Update source URLs, effective dates, notes and smoke tests.
5. Keep unsupported cases blocked until the relevant computation is implemented and tested.

## Reference smoke tests

- NBR guide example: ordinary-rate income BDT 5,000,000 for a general taxpayer produces slab tax BDT 1,110,000 before rebate, minimum tax and surcharge.
- NBR guide example: BDT 430,000 income with eligible investment BDT 96,000, for a qualifying new taxpayer, produces minimum tax BDT 1,000 after rebate.
- Surcharge smoke test: BDT 700,000 income with declared net assets below BDT 4 crore but more than one qualifying motor vehicle applies the 10% surcharge condition.

These tests validate the implemented formula paths only; they do not establish that every taxpayer fact pattern is covered.


## Salary income computation added — 1 December 2026

The browser calculator now has two salary modes:

1. **Private / non-SRO employment:** annual basic pay, bonuses, taxable allowances, arrears, perquisites and other taxable employment receipts are totalled. The exemption is the lower of one-third of gross employment income or BDT 500,000 under Sixth Schedule Part I paragraph 27. The user must enter amounts after excluding legally non-taxable reimbursements and other specific exemptions.
2. **Government pay-order employee:** SRO No. 225-Law/Income Tax-07/2023 mode totals basic pay, festival allowance/bonus and other taxable employment receipts. Only allowances/benefits listed in the applicable government pay order and qualifying retirement lump grant are excluded. The paragraph 27 one-third/BDT 500,000 exemption is not applied.

Primary references:
- NBR Income Tax Guide 2026–2027, pages 20–27 and examples: https://www.taxeszone17.gov.bd/upload/4ddcbd905c702fd28f048348d2c2338e.pdf
- SRO No. 225-Law/Income Tax-07/2023, Bangladesh Gazette, 17 July 2023: https://www.dpp.gov.bd/upload_file/gazettes/49519_94209.pdf

**User input limitation:** This is a guided computation, not an automated payslip parser. The taxpayer must classify each annual amount correctly and confirm that they fall within SRO 225. If SRO applicability or the legal treatment of any receipt is uncertain, obtain professional review before filing.


## Investment rebate calculator update — 1 December 2026

The single manually-entered eligible-investment total has been replaced by category-wise inputs. The calculator applies these explicit statutory caps automatically: life-insurance premium is limited to 10% of actual sum assured; Government securities are capped at BDT 500,000; eligible unit certificates / mutual funds / ETFs / joint investment scheme units are capped at BDT 500,000; eligible scheduled-bank or finance-company DPS is capped at BDT 120,000. Other categories (qualifying provident funds, approved superannuation, Universal Pension Scheme contributions, listed shares, qualifying Zakat/donations and approved benevolent/group-insurance contributions) are totalled from user-entered qualifying amounts and remain subject to the applicable statutory conditions and other schedule limits.

For Tax Years 2026–2027 and 2027–2028, section 78 rebate is the lower of:
- 3% of qualifying total income (A);
- 10% of eligible investment and expenditure (B); or
- BDT 750,000.

Finance Act 2026, section 61, effective 1 July 2026, amended the investment rate from 15% to 10% and the maximum from BDT 1,000,000 to BDT 750,000. A is defaulted to ordinary-rate taxable income because special-rate income, partnership share income and final-tax income cases are blocked by this estimator. The calculator no longer asks the taxpayer to manually enter A or a single investment total.

Primary sources:
- Income Tax Act 2023, section 78, current amendment notes: https://bdlaws.minlaw.gov.bd/act-1429/section-51908.html?lang=bn
- Income Tax Act 2023, Sixth Schedule Part 3, paragraphs 1–2: https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf
- Finance Act 2026 (Act No. 96 of 2026), section 61: https://nbr.gov.bd/regulations/acts/finance-acts/eng/contents/eng

Limitations: statutory conditions and sub-limits for PF, superannuation, listed shares, Zakat, donations, benevolent funds and group insurance are not inferred from a simple amount field. Users must enter only amounts supported by eligibility and evidence. This module remains an estimate, not a full return computation.


## Correction: thresholds and area-based minimum tax — 1 December 2026

Corrected both Tax Year 2026–27 and 2027–28 based on NBR Budget Speech 2026 and Finance Act 2026:
- General: BDT 375,000
- Female / age 65+: BDT 425,000
- Third gender / person with disability: BDT 500,000
- Gazetted war-wounded freedom fighter / July warrior: BDT 525,000
- Eligible parent/guardian additional threshold: BDT 50,000 per eligible dependent, subject to statutory declaration.
- Minimum tax when income exceeds applicable threshold: Dhaka North/South and Chattogram City Corporations BDT 5,000; other City Corporations BDT 4,000; outside City Corporations BDT 3,000; qualifying new taxpayer BDT 1,000.

The estimator now requires a location category for minimum tax. Official sources:
- NBR Budget Speech 2026, tax-free thresholds: https://nbr.gov.bd/uploads/budget/Budget_Speech_Bangla.pdf
- NBR Budget 2026 appendix / individual slabs: https://nbr.gov.bd/uploads/budget/Bangla.pdf
- NBR FAQ on minimum tax location: https://nbr.gov.bd/faq/income-tax-faq


## Critical statutory correction after review of NBR Income Tax Paripatra 2026–2027 and Finance Act 2026 — 1 December 2026

The earlier 1 December 2026 code commit incorrectly used the original budget proposal thresholds and area-based minimum tax. These have now been corrected to the enacted Finance Act 2026 (Act No. 96 of 2026), Schedule 2:

### Tax Years 2026–27 and 2027–28
- General individual: BDT 400,000.
- Female / age 65+: BDT 450,000.
- Third gender / individual with disability: BDT 525,000.
- Gazetted war-wounded freedom fighter / gazetted July warrior: BDT 550,000.
- Eligible parent/legal guardian additional exemption: BDT 50,000 per qualifying disabled child/dependent, subject to statutory conditions.
- Slabs after the applicable tax-free threshold: next BDT 300,000 @10%; next BDT 400,000 @15%; next BDT 500,000 @20%; next BDT 2,000,000 @25%; remaining income @30%.
- Minimum tax where total income exceeds the applicable threshold: BDT 5,000 for regular taxpayers; BDT 1,000 for qualifying new taxpayers. The earlier location-based BDT 3,000/4,000/5,000 table was incorrect for AY 2026–27 onward and has been removed.

### Net wealth surcharge — unchanged for AY 2026–27 to AY 2030–31
- Net wealth up to BDT 40,000,000: Nil.
- Net wealth over BDT 40,000,000 up to BDT 100,000,000: 10%.
- Net wealth over BDT 100,000,000 up to BDT 200,000,000: 20%.
- Net wealth over BDT 200,000,000 up to BDT 500,000,000: 30%.
- Net wealth over BDT 500,000,000: 35%.
- 10% surcharge also applies where the individual owns more than one motor car in their own name, or owns house property with total area exceeding 8,000 square feet. Higher net-wealth bands take precedence where applicable.
- Surcharge is a percentage of the tax amount calculated by applying the applicable individual tax rates; it is not a percentage of net wealth.

### Environment surcharge is separate
The current calculator does not yet calculate environment surcharge. Finance Act 2026 Schedule 2 Part 3 prescribes per-vehicle rates: up to 1,500cc BDT 25,000; >1,500–2,000cc BDT 50,000; >2,000–2,500cc BDT 75,000; >2,500–3,000cc BDT 150,000; >3,000–3,500cc BDT 200,000; >3,500cc BDT 350,000. A motor-car count/engine-capacity module is required before claiming a complete vehicle surcharge calculation.

Primary sources:
- NBR Income Tax Paripatra 2026–2027: https://nbr.gov.bd/uploads/paripatra/Aykor_Poripothro_2026-2027_BG_Press_Modify_Copy.pdf
- NBR Income Tax Nirdeshika 2026–2027: https://nbr.gov.bd/uploads/publications/Aykor_Nirdashikha_2026-2027_BG_Press_Modify_Copy.pdf
- Finance Act 2026 (Act No. 96 of 2026), Schedule 2: https://nbr.gov.bd/uploads/acts/Finance_Act_2026.pdf
- Official Gazette, 30 June 2026, Schedule 2: https://www.dpp.gov.bd/upload_file/gazettes/2026-06-30-20421.pdf

The current code uses the enacted thresholds and minimum tax. Net wealth surcharge bands are already reflected in the calculator rules. Environment surcharge remains explicitly excluded until vehicle-wise engine capacity inputs and test cases are implemented.


## Final NBR Income Tax Guide 2026–2027 review — corrected 1 December 2026

The NBR Income Tax Guide 2026–2027 (published 24 September 2026; guide dated 1 September 2026) was checked directly. The applicable 2026–27 thresholds are:
- General individual: BDT 400,000.
- Female / age 65+: BDT 450,000.
- Third gender / person with disability: BDT 525,000.
- Gazetted war-wounded freedom fighter / gazetted July warrior: BDT 550,000.
- Additional BDT 50,000 for each eligible disabled child/dependent, one parent/legal guardian only.

The slab rates are:
- First BDT 400,000: 0%.
- Next BDT 300,000: 10%.
- Next BDT 400,000: 15%.
- Next BDT 500,000: 20%.
- Next BDT 2,000,000: 25%.
- Remaining income: 30%.

Minimum tax for AY 2026–27: BDT 5,000 if total income exceeds the applicable exemption threshold and tax after rebate is below BDT 5,000; qualifying new taxpayer BDT 1,000. No location-based variation applies.

Surcharge under Finance Act 2026 Schedule 2 Part 2:
- Up to BDT 40,000,000 net wealth: nil.
- Above BDT 40,000,000 up to BDT 100,000,000: 10%.
- Above BDT 100,000,000 up to BDT 200,000,000: 20%.
- Above BDT 200,000,000 up to BDT 500,000,000: 30%.
- Above BDT 500,000,000: 35%.
- The 10% trigger also applies where the individual has more than one “motor vehicle” as legally defined, or house property area exceeds 8,000 square feet; statutory definition excludes specified classes (e.g. buses, minibuses, trucks, pickups, auto-rickshaws and motorcycles).

Critical calculation-order correction: NBR Guide 2026–27, Chapter 4, pages 50–52 and 62–63, states that surcharge is computed on the tax amount calculated by applying the applicable slab rates, excluding environmental surcharge. It is not computed on the amount after investment rebate or the minimum-tax floor. The calculator now uses gross slab tax (before rebate/minimum tax) as the surcharge base. Minimum tax is then applied to tax after rebate; surcharge is shown separately.

The calculator still does NOT calculate environmental surcharge or motor-vehicle advance tax; these are distinct from wealth-based surcharge and must not be represented as included.

Primary official source:
- NBR Income Tax Guide 2026–2027: https://nbr.gov.bd/uploads/publications/Aykor_Nirdashikha_2026-2027_BG_Press_Modify_Copy.pdf
- NBR Income Tax Paripatra 2026–2027: https://nbr.gov.bd/uploads/paripatra/Aykor_Poripothro_2026-2027_BG_Press_Modify_Copy.pdf
- Finance Act 2026, Act No. 96 of 2026, Schedule 2: https://nbr.gov.bd/uploads/acts/Finance_Act_2026.pdf

Note: For AY 2027–28, the calculator currently carries forward the statutory slab/threshold set for that year based on Finance Act 2026; review future amending law/SRO before the next filing season.
