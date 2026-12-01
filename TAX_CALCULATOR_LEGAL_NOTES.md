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
