'use strict';

(function (root) {
  // (A)-class Malaysia LHDN Resident Individual Income Tax (YA 2025-2026)
  // All monetary inputs and outputs are calculated in integer sen (1 RM = 100 sen)
  // to avoid floating-point rounding drift.
  const LAW_META = Object.freeze({
    region: 'MY',
    taxYear: '2025-2026',
    effectiveFrom: '2025-01-01',
    reviewDue: '2027-01-01',
    authority: 'LHDN (Lembaga Hasil Dalam Negeri Malaysia)',
    officialUrl: 'https://www.hasil.gov.my/'
  });

  const MAX_RM = 100_000_000;
  const MAX_SEN = MAX_RM * 100;
  const SEN_PER_RM = 100;

  // Individual relief & statutory caps in sen
  const RELIEF_CAPS = Object.freeze({
    individual: 9_000 * SEN_PER_RM,      // Automatic RM 9,000
    epfLife: 7_000 * SEN_PER_RM,         // EPF (max RM 4,000) + Life Insurance/Takaful (max RM 3,000)
    lifestyle: 2_500 * SEN_PER_RM,       // Lifestyle (PC, phone, books, internet)
    medical: 10_000 * SEN_PER_RM,        // Serious disease, fertility, check-up/dental/vaccine
    sspn: 8_000 * SEN_PER_RM,            // SSPN net education savings deposit
    sports: 1_000 * SEN_PER_RM,          // Additional sports equipment & gym relief
    eduMedIns: 4_000 * SEN_PER_RM,       // Education & medical insurance (YA 2025: RM 4,000)
    parentsMed: 8_000 * SEN_PER_RM,      // Medical care for parents/grandparents
    spouse: 4_000 * SEN_PER_RM,          // Spouse with no income
    childPerUnit: 2_000 * SEN_PER_RM,    // RM 2,000 per unmarried child (<18 or full-time study)
    childcare: 3_000 * SEN_PER_RM        // Childcare/kindergarten (age <= 6)
  });

  const REBATE_THRESHOLD_SEN = 35_000 * SEN_PER_RM;
  const INDIVIDUAL_REBATE_SEN = 400 * SEN_PER_RM;
  const CLIFF_WINDOW_SEN = 3_000 * SEN_PER_RM; // Highlight RM 35,001 - RM 38,000

  // Malaysia Resident Individual Tax Brackets (YA 2024 / 2025 / 2026)
  // [fromSen, toSen, rateBasisPoints] where 100 bp = 1%
  const TAX_BRACKETS = Object.freeze([
    [0, 5_000 * SEN_PER_RM, 0],
    [5_000 * SEN_PER_RM, 20_000 * SEN_PER_RM, 100],
    [20_000 * SEN_PER_RM, 35_000 * SEN_PER_RM, 300],
    [35_000 * SEN_PER_RM, 50_000 * SEN_PER_RM, 600],
    [50_000 * SEN_PER_RM, 70_000 * SEN_PER_RM, 1100],
    [70_000 * SEN_PER_RM, 100_000 * SEN_PER_RM, 1900],
    [100_000 * SEN_PER_RM, 400_000 * SEN_PER_RM, 2500],
    [400_000 * SEN_PER_RM, 600_000 * SEN_PER_RM, 2600],
    [600_000 * SEN_PER_RM, 2_000_000 * SEN_PER_RM, 2800],
    [2_000_000 * SEN_PER_RM, Infinity, 3000]
  ]);

  function parseUtcDate(isoDate) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    return Date.UTC(year, month, day);
  }

  function isReviewOverdue(referenceDate = new Date()) {
    const dueUtc = parseUtcDate(LAW_META.reviewDue);
    if (dueUtc === null) return false;
    const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
    if (Number.isNaN(ref.getTime())) return false;
    const refDayUtc = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());
    return refDayUtc >= dueUtc;
  }

  function toSen(rmValue, capSen = MAX_SEN) {
    const cleaned = typeof rmValue === 'string' ? rmValue.replace(/,/g, '').trim() : rmValue;
    if (cleaned === '' || cleaned === null || cleaned === undefined) return 0;
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const sen = Math.round(num * SEN_PER_RM);
    return Math.min(capSen, Math.max(0, sen));
  }

  function toRm(sen) {
    return Math.round(Number(sen) || 0) / SEN_PER_RM;
  }

  function clampChildren(count) {
    const n = Math.floor(Number(count));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(10, n);
  }

  function normalizeInput(raw = {}) {
    const annualIncomeSen = toSen(raw.annualIncome, MAX_SEN);
    const epfLifeSen = toSen(raw.epfLife, RELIEF_CAPS.epfLife);
    const lifestyleSen = toSen(raw.lifestyle, RELIEF_CAPS.lifestyle);
    const medicalSen = toSen(raw.medical, RELIEF_CAPS.medical);
    const sspnSen = toSen(raw.sspn, RELIEF_CAPS.sspn);
    const sportsSen = toSen(raw.sports, RELIEF_CAPS.sports);
    const eduMedInsSen = toSen(raw.eduMedIns, RELIEF_CAPS.eduMedIns);
    const parentsMedSen = toSen(raw.parentsMed, RELIEF_CAPS.parentsMed);
    const spouseEligible = Boolean(raw.spouseRelief);
    const childrenCount = clampChildren(raw.childrenCount);
    const childcareSen = toSen(raw.childcare, RELIEF_CAPS.childcare);
    const zakatSen = toSen(raw.zakat, MAX_SEN);

    return {
      annualIncomeSen,
      epfLifeSen,
      lifestyleSen,
      medicalSen,
      sspnSen,
      sportsSen,
      eduMedInsSen,
      parentsMedSen,
      spouseEligible,
      childrenCount,
      childcareSen,
      zakatSen
    };
  }

  function calculateMyIncomeTax(rawInput = {}) {
    const norm = normalizeInput(rawInput);

    const reliefs = {
      individualSen: RELIEF_CAPS.individual,
      epfLifeSen: norm.epfLifeSen,
      lifestyleSen: norm.lifestyleSen,
      medicalSen: norm.medicalSen,
      sspnSen: norm.sspnSen,
      sportsSen: norm.sportsSen,
      eduMedInsSen: norm.eduMedInsSen,
      parentsMedSen: norm.parentsMedSen,
      spouseSen: norm.spouseEligible ? RELIEF_CAPS.spouse : 0,
      childrenSen: norm.childrenCount * RELIEF_CAPS.childPerUnit,
      childcareSen: norm.childcareSen
    };

    const claimedReliefsSen =
      reliefs.individualSen +
      reliefs.epfLifeSen +
      reliefs.lifestyleSen +
      reliefs.medicalSen +
      reliefs.sspnSen +
      reliefs.sportsSen +
      reliefs.eduMedInsSen +
      reliefs.parentsMedSen +
      reliefs.spouseSen +
      reliefs.childrenSen +
      reliefs.childcareSen;

    const effectiveReliefsSen = Math.min(norm.annualIncomeSen, claimedReliefsSen);
    const chargeableIncomeSen = Math.max(0, norm.annualIncomeSen - claimedReliefsSen);

    const bands = [];
    let grossTaxSen = 0;
    let marginalRatePct = 0;

    for (const [fromSen, toSenLimit, rateBp] of TAX_BRACKETS) {
      const sliceSen = chargeableIncomeSen > fromSen
        ? Math.max(0, Math.min(chargeableIncomeSen, toSenLimit) - fromSen)
        : 0;
      const bandTaxSen = Math.round((sliceSen * rateBp) / 10000);
      grossTaxSen += bandTaxSen;

      if (chargeableIncomeSen > fromSen && (chargeableIncomeSen <= toSenLimit || toSenLimit === Infinity)) {
        marginalRatePct = rateBp / 100;
      }

      bands.push({
        fromSen,
        toSen: toSenLimit,
        ratePct: rateBp / 100,
        sliceSen,
        taxSen: bandTaxSen
      });
    }

    // RM 400 individual rebate applies when chargeable income <= RM 35,000
    const eligibleIndividualRebate = chargeableIncomeSen <= REBATE_THRESHOLD_SEN;
    const rawIndividualRebateSen = eligibleIndividualRebate ? INDIVIDUAL_REBATE_SEN : 0;

    // Non-refundable rebates cannot exceed gross tax
    const appliedIndividualRebateSen = Math.min(grossTaxSen, rawIndividualRebateSen);
    const remainingAfterIndividual = grossTaxSen - appliedIndividualRebateSen;
    const appliedZakatRebateSen = Math.min(remainingAfterIndividual, norm.zakatSen);
    const totalRebateAppliedSen = appliedIndividualRebateSen + appliedZakatRebateSen;
    const netTaxPayableSen = grossTaxSen - totalRebateAppliedSen;

    const monthlyTaxSen = Math.round(netTaxPayableSen / 12);
    const afterTaxIncomeSen = Math.max(0, norm.annualIncomeSen - netTaxPayableSen);
    const effectiveRatePct = norm.annualIncomeSen > 0
      ? (netTaxPayableSen / norm.annualIncomeSen) * 100
      : 0;

    const nearRebateCliff = chargeableIncomeSen > REBATE_THRESHOLD_SEN &&
      chargeableIncomeSen <= REBATE_THRESHOLD_SEN + CLIFF_WINDOW_SEN;
    const excessOverRebateSen = nearRebateCliff
      ? chargeableIncomeSen - REBATE_THRESHOLD_SEN
      : 0;

    return {
      meta: LAW_META,
      inputSen: norm,
      reliefs,
      claimedReliefsSen,
      effectiveReliefsSen,
      chargeableIncomeSen,
      bands,
      grossTaxSen,
      eligibleIndividualRebate,
      rawIndividualRebateSen,
      appliedIndividualRebateSen,
      appliedZakatRebateSen,
      totalRebateAppliedSen,
      netTaxPayableSen,
      monthlyTaxSen,
      afterTaxIncomeSen,
      effectiveRatePct,
      marginalRatePct,
      nearRebateCliff,
      excessOverRebateSen
    };
  }

  const api = {
    LAW_META,
    RELIEF_CAPS,
    TAX_BRACKETS,
    REBATE_THRESHOLD_SEN,
    INDIVIDUAL_REBATE_SEN,
    toSen,
    toRm,
    parseUtcDate,
    isReviewOverdue,
    normalizeInput,
    calculateMyIncomeTax
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.MyTaxCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
