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
