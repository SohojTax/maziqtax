(() => {
  const $ = (id) => document.getElementById(id);
  const money = (n) => `৳${Math.round(n).toLocaleString('en-BD')}`;
  const number = (id) => {
    const value = Number($(id).value || 0);
    return Number.isFinite(value) && value >= 0 ? value : NaN;
  };
  const incomeFields = ['salary','rent','agriculture','business','financial','other'];
  const salaryFieldIds = {
    private: ['privateBasic','privateBonus','privateAllowances','privateArrears','privatePerquisites','privateOther'],
    government_pay_order: ['govBasic','govFestivalBonus','govOtherTaxable','govExemptAllowances','govExemptLumpGrant']
  };
  function calculateSalaryIncome(rules) {
    const type = $('salaryType').value;
    const ids = salaryFieldIds[type];
    const amounts = {};
    for (const id of ids) {
      amounts[id] = number(id);
      if (!Number.isFinite(amounts[id])) throw new Error('চাকরির বেতন-ভাতার ঘরে শূন্য বা তার বেশি বৈধ সংখ্যা লিখুন।');
    }
    if (type === 'government_pay_order') {
      const taxableGross = amounts.govBasic + amounts.govFestivalBonus + amounts.govOtherTaxable;
      const exemptAllowances = amounts.govExemptAllowances + amounts.govExemptLumpGrant;
      return {
        type, gross: taxableGross, exemption: 0, taxable: taxableGross,
        exemptAllowances,
        rows: [
          ['সরকারি বেতন আদেশভুক্ত মূল বেতন', money(amounts.govBasic)],
          ['উৎসব ভাতা ও বোনাস', money(amounts.govFestivalBonus)],
          ['অন্যান্য করযোগ্য চাকরি-প্রাপ্তি', money(amounts.govOtherTaxable)],
          ['SRO 225 অনুযায়ী করমুক্ত ভাতা ও যোগ্য লাম্পগ্র্যান্ট', money(exemptAllowances)],
          ['চাকরি হতে করযোগ্য আয় (১/৩ অব্যাহতি নেই)', money(taxableGross)]
        ]
      };
    }
    const gross = ids.reduce((sum,id) => sum + amounts[id], 0);
    const cap = Number(rules.employment_exemption_cap ?? 500000);
    const exemption = Math.min(gross / 3, cap);
    return {
      type, gross, exemption, taxable: Math.max(0,gross-exemption), exemptAllowances: 0,
      rows: [
        ['চাকরি হতে মোট করযোগ্য প্রাপ্তি', money(gross)],
        ['চাকরি হতে অব্যাহতি (১/৩ অথবা ' + money(cap) + '—যেটি কম)', '− ' + money(exemption)],
        ['চাকরি হতে করযোগ্য আয়', money(Math.max(0,gross-exemption))]
      ]
    };
  }
  function calculateEligibleInvestment() {
    const ids = ['lifeInsurancePremium','lifeInsuranceSumAssured','providentFund','superannuationFund','governmentSecurities','fundUnits','dps','universalPension','listedShares','zakatDonation','approvedDonation','benevolentFund'];
    const v = {};
    for (const id of ids) {
      v[id] = number(id);
      if (!Number.isFinite(v[id])) throw new Error('বিনিয়োগের প্রতিটি ঘরে শূন্য বা তার বেশি বৈধ সংখ্যা লিখুন।');
    }
    const rows = [
      ['জীবনবিমা (প্রিমিয়াম অথবা বিমাকৃত অঙ্কের ১০%—যেটি কম)', Math.min(v.lifeInsurancePremium, v.lifeInsuranceSumAssured * 0.10)],
      ['যোগ্য PF / GPF / Recognized PF অবদান', v.providentFund],
      ['অনুমোদিত Superannuation Fund', v.superannuationFund],
      ['সরকারি সিকিউরিটিজ (সর্বোচ্চ ৳৫ লাখ)', Math.min(v.governmentSecurities, 500000)],
      ['Mutual Fund / ETF / Unit Certificate (সর্বোচ্চ ৳৫ লাখ)', Math.min(v.fundUnits, 500000)],
      ['DPS (সর্বোচ্চ ৳১.২০ লাখ)', Math.min(v.dps, 120000)],
      ['সর্বজনীন পেনশন স্কিম', v.universalPension],
      ['তালিকাভুক্ত শেয়ার', v.listedShares],
      ['যোগ্য যাকাত ফান্ডে প্রদান', v.zakatDonation],
      ['অন্যান্য অনুমোদিত অনুদান', v.approvedDonation],
      ['অনুমোদিত Benevolent Fund / Group Insurance', v.benevolentFund]
    ];
    return { total: rows.reduce((sum, row) => sum + row[1], 0), rows };
  }

  function updateSalaryMode() {
    const govt = $('salaryType').value === 'government_pay_order';
    $('governmentSalaryFields').classList.toggle('hidden', !govt);
    $('privateSalaryFields').classList.toggle('hidden', govt);
  }

  function slabTax(income, threshold, slabs) {
    let remaining = Math.max(0, income - threshold);
    let tax = 0;
    const rows = [{ label: `প্রথম ${money(threshold)} পর্যন্ত`, taxable: Math.min(income, threshold), rate: 0, tax: 0 }];
    for (let i = 1; i < slabs.length && remaining > 0; i++) {
      const slab = slabs[i];
      const amount = slab.amount == null ? remaining : Math.min(remaining, slab.amount);
      const due = amount * slab.rate;
      tax += due;
      rows.push({ label: `${money(amount)} @ ${(slab.rate * 100).toFixed(0)}%`, taxable: amount, rate: slab.rate, tax: due });
      remaining -= amount;
    }
    return { tax, rows };
  }

  function renderError(message) {
    $('errorBox').textContent = message;
    $('errorBox').classList.remove('hidden');
    $('result').classList.add('hidden');
  }

  async function init() {
    let ruleData;
    try {
      const response = await fetch('../data/tax-rules.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('rules unavailable');
      ruleData = await response.json();
    } catch (_) {
      renderError('Tax rule data load করা যায়নি। পেজটি সার্ভার থেকে খুলুন এবং data/tax-rules.json ফাইলটি আছে কি না যাচাই করুন।');
      return;
    }

    $('taxForm').addEventListener('submit', (event) => {
      event.preventDefault();
      $('errorBox').classList.add('hidden');
      const rules = ruleData.rule_sets.find(x => x.id === $('taxYear').value && x.verified === true);
      if (!rules) return renderError('নির্বাচিত করবর্ষের যাচাইকৃত নিয়ম পাওয়া যায়নি।');

      const unsupported = [
        ['specialIncome', 'বিশেষ/চূড়ান্ত করহার বা মূলধনি আয়'],
        ['partnershipIncome', 'ফার্ম/ব্যক্তিসংঘের অংশীদারি আয়'],
        ['turnoverTax', 'টার্নওভার কর বা উৎসভিত্তিক ন্যূনতম কর'],
        ['nonResidentForeign', 'অনিবাসী বিদেশি ব্যক্তি করদাতা']
      ].filter(([id]) => $(id).checked).map(([, label]) => label);
      if (unsupported.length) return renderError(`এই রিটার্নে ${unsupported.join(', ')} রয়েছে। এই সাধারণ স্ল্যাব ক্যালকুলেটর দিয়ে নির্ভরযোগ্য চূড়ান্ত হিসাব সম্ভব নয়। বিস্তারিত হিসাবের জন্য MAZIQ TAX-এর সঙ্গে যোগাযোগ করুন।`);

      const values = {};
      let salaryCalc;
      try { salaryCalc = calculateSalaryIncome(rules); }
      catch (error) { return renderError(error.message); }
      values.salary = salaryCalc.taxable;
      for (const id of incomeFields.filter(id => id !== 'salary')) {
        values[id] = number(id);
        if (!Number.isFinite(values[id])) return renderError('আয়ের ঘরে শূন্য বা তার বেশি বৈধ সংখ্যা লিখুন।');
      }
      const disabledDependents = number('disabledDependents');
      let investmentCalc;
      try { investmentCalc = calculateEligibleInvestment(); }
      catch (error) { return renderError(error.message); }
      const eligibleInvestment = investmentCalc.total;
      const netWealth = number('netWealth');
      const houseArea = number('houseArea');
      const tds = number('tds');
      const advanceTax = number('advanceTax');
      if ([disabledDependents,netWealth,houseArea,tds,advanceTax].some(v => !Number.isFinite(v))) return renderError('অন্যান্য ঘরগুলোতে শূন্য বা তার বেশি বৈধ সংখ্যা লিখুন।');
      if (disabledDependents > 20) return renderError('প্রতিবন্ধী সন্তান/পোষ্যের সংখ্যা সর্বোচ্চ ২০ হতে পারে।');
      if (disabledDependents > 0 && !$('claimsDisabledDependent').checked) return renderError('অতিরিক্ত করমুক্ত সীমা দাবি করতে হলে যোগ্য পিতা/মাতা/আইনগত অভিভাবক হওয়ার ঘোষণা নিশ্চিত করুন।');

      const totalIncome = incomeFields.reduce((sum,id) => sum + values[id], 0);
      const category = $('taxpayerType').value;
      const baseThreshold = rules.tax_free_thresholds[category];
      const threshold = baseThreshold + disabledDependents * rules.tax_free_thresholds.disabled_dependent_additional;
      const taxCalc = slabTax(totalIncome, threshold, rules.slabs);
      const qualifyingIncome = totalIncome;
      const rebate = Math.min(
        qualifyingIncome * rules.rebate.qualifying_income_rate,
        eligibleInvestment * rules.rebate.eligible_investment_rate,
        rules.rebate.maximum,
        taxCalc.tax
      );
      const afterRebate = Math.max(0, taxCalc.tax - rebate);
      const aboveThreshold = totalIncome > threshold;
      const minimumTax = aboveThreshold
        ? ($('newTaxpayer').value === 'yes' ? rules.minimum_tax.new_taxpayer : rules.minimum_tax.regular)
        : 0;
      const taxAfterMinimum = Math.max(afterRebate, minimumTax);

      const multipleVehicles = $('multipleVehicles').checked;
      const specialAssetCondition = multipleVehicles || houseArea > rules.surcharge.house_area_sqft_threshold;
      let surchargeRate = 0;
      if (netWealth > rules.surcharge.net_wealth_threshold) {
        const band = rules.surcharge.bands.find(x => x.up_to === null || netWealth <= x.up_to);
        surchargeRate = band ? band.rate : 0;
      } else if (specialAssetCondition) {
        surchargeRate = rules.surcharge.multiple_motor_vehicle_rate;
      }
      // Finance Act 2026 Schedule 2 Part 2: surcharge is applied to tax computed at applicable slab rates, before rebate and minimum-tax floor.
      const surchargeBase = taxCalc.tax;
      const surcharge = surchargeBase * surchargeRate;
      const taxBeforeCredits = taxAfterMinimum + surcharge;
      const credits = tds + advanceTax;
      const balance = taxBeforeCredits - credits;
      const due = Math.max(0, balance);
      const refundable = Math.max(0, -balance);

      $('grossKpi').textContent = money(taxCalc.tax);
      $('payableKpi').textContent = money(taxBeforeCredits);
      $('balanceKpi').textContent = refundable > 0 ? `${money(refundable)} অতিরিক্ত` : money(due);
      const investmentRows = investmentCalc.rows.map(([label, amount]) => `<tr><td>${label}</td><td>${money(amount)}</td></tr>`).join('');
      const rows = [
        ['চাকরি হতে করযোগ্য আয়', money(salaryCalc.taxable)],
        ['যোগ্য বিনিয়োগ ও ব্যয়ের মোট অঙ্ক', money(eligibleInvestment)],
        ['মোট সাধারণ হারে করযোগ্য আয়', money(totalIncome)],
        ['করমুক্ত সীমা', money(threshold)],
        ['স্ল্যাব অনুযায়ী রেয়াত-পূর্ব আয়কর', money(taxCalc.tax)],
        ['বিনিয়োগজনিত কর রেয়াত', `− ${money(rebate)}`],
        ['রেয়াত-পরবর্তী কর', money(afterRebate)],
        ['ন্যূনতম কর', money(minimumTax)],
        ['ন্যূনতম করসহ আয়কর', money(taxAfterMinimum)],
        [`সারচার্জ (${(surchargeRate*100).toFixed(0)}%)`, money(surcharge)],
        ['TDS/TCS ক্রেডিট', `− ${money(tds)}`],
        ['অগ্রিম/স্বপ্রদত্ত কর ক্রেডিট', `− ${money(advanceTax)}`],
        ['নিট বকেয়া কর', money(due)],
        ['সম্ভাব্য অতিরিক্ত পরিশোধ', money(refundable)]
      ];
      const slabRows = taxCalc.rows.map(r => `<tr><td>${r.label}</td><td>${money(r.taxable)}</td><td>${(r.rate*100).toFixed(0)}%</td><td>${money(r.tax)}</td></tr>`).join('');
      const salaryRows = salaryCalc.rows.map(([label,value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join('');
      $('breakdown').innerHTML = `<h3 style="font-size:14px;color:var(--g);margin:20px 0 6px">চাকরি হতে আয়ের হিসাব</h3><table class="calc-table"><tbody>${salaryRows}</tbody></table><h3 style="font-size:14px;color:var(--g);margin:20px 0 6px">বিনিয়োগের যোগ্য অঙ্ক নিরূপণ</h3><table class="calc-table"><tbody>${investmentRows}<tr><th>মোট যোগ্য বিনিয়োগ ও ব্যয়</th><th>${money(eligibleInvestment)}</th></tr></tbody></table><h3 style="font-size:14px;color:var(--g);margin:20px 0 6px">কর স্ল্যাবের হিসাব</h3><table class="calc-table"><thead><tr><th>স্ল্যাব</th><th>আয়</th><th>হার</th><th>কর</th></tr></thead><tbody>${slabRows}</tbody></table><table class="calc-table"><tbody>${rows.map(([label,value])=>`<tr><td>${label}</td><td>${value}</td></tr>`).join('')}</tbody></table>`;
      const warnings = [];
      warnings.push('করমুক্ত সীমা ও ন্যূনতম কর করবর্ষ এবং করদাতার অবস্থান অনুযায়ী নির্ধারণ করা হয়েছে।');
      warnings.push('ধারা ৭৮ অনুযায়ী রেয়াত = যোগ্য আয়ের ৩%, যোগ্য বিনিয়োগের ১০% অথবা ৳৭,৫০,০০০—এই তিনটির মধ্যে সর্বনিম্ন; বিনিয়োগের খাতভিত্তিক সীমা প্রয়োগ করা হয়েছে।');
      warnings.push('PF, Superannuation, অনুদান, যাকাত ও অন্যান্য শর্তযুক্ত বিনিয়োগের ক্ষেত্রে কেবল আইনসম্মত যোগ্য অঙ্ক লিখতে হবে; প্রয়োজনীয় অনুমোদন/প্রমাণপত্র আলাদাভাবে যাচাই করুন।');
      warnings.push('আয়ের প্রতিটি খাতের করযোগ্য নিট আয় আইন অনুযায়ী নিরূপণ করা হয়েছে—এটি ব্যবহারকারীর দেওয়া তথ্যের ওপর নির্ভরশীল।');
      warnings.push('সারচার্জ স্ল্যাব অনুযায়ী রেয়াত-পূর্ব করের উপর গণনা করা হয়েছে; নিট সম্পদ, একাধিক মোটর গাড়ি/৮,০০০ বর্গফুটের বেশি গৃহ-সম্পত্তির শর্ত প্রযোজ্য।');
      warnings.push('পরিবেশ সারচার্জ, মোটরযানের অগ্রিম কর, বিশেষ উৎসের ন্যূনতম কর, টার্নওভার কর, মূলধনি আয়/বিশেষ করহার, অংশীদারি আয়ের গড়কর, বিলম্বজনিত অতিরিক্ত কর এবং পরবর্তী SRO/সংশোধনী এই ফলাফলে অন্তর্ভুক্ত নয়।');
      $('resultWarnings').innerHTML = warnings.map(x=>`• ${x}`).join('<br>');
      $('result').classList.remove('hidden');
      $('result').scrollIntoView({behavior:'smooth',block:'start'});
    });
    $('salaryType').addEventListener('change', updateSalaryMode);
    updateSalaryMode();
    $('taxForm').addEventListener('reset', () => { $('result').classList.add('hidden'); $('errorBox').classList.add('hidden'); setTimeout(updateSalaryMode,0); });
    $('printResult').addEventListener('click', () => window.print());
  }
  document.addEventListener('DOMContentLoaded', init);
})();
