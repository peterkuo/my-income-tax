'use strict';

(function (root) {
  // (A)-class Malaysia LHDN Resident Individual Income Tax (YA 2025-2026)
  // Powered by compiled single-source-of-truth calculator-kit engine (BigInt integer sen).
  const kit = (typeof module !== 'undefined' && module.exports && typeof require === 'function')
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const descriptor = (typeof module !== 'undefined' && module.exports && typeof require === 'function')
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!kit || !descriptor) {
    throw new Error('Missing CalculatorKit or CalculatorDescriptor runtime.');
  }

  const engine = kit.createCalculatorEngine(descriptor);
  const activeParams = descriptor.params[descriptor.ruleSets[0].paramsRef];

  const LAW_META = Object.freeze({
    region: descriptor.LAW_META.region,
    taxYear: descriptor.LAW_META.taxYear,
    effectiveFrom: descriptor.LAW_META.effectiveFrom,
    reviewDue: descriptor.LAW_META.reviewDue,
    authority: descriptor.LAW_META.authority,
    officialUrl: descriptor.LAW_META.officialUrl
  });

  const SEN_PER_RM = 100;
  const MAX_SEN = Number(activeParams.maxSen);
  const MAX_RM = MAX_SEN / SEN_PER_RM;

  const RELIEF_CAPS = Object.freeze({
    individual: Number(activeParams.individualReliefSen),
    epfLife: Number(activeParams.epfLifeCapSen),
    lifestyle: Number(activeParams.lifestyleCapSen),
    medical: Number(activeParams.medicalCapSen),
    sspn: Number(activeParams.sspnCapSen),
    sports: Number(activeParams.sportsCapSen),
    eduMedIns: Number(activeParams.eduMedInsCapSen),
    parentsMed: Number(activeParams.parentsMedCapSen),
    spouse: Number(activeParams.spouseReliefSen),
    childPerUnit: Number(activeParams.childPerUnitSen),
    childcare: Number(activeParams.childcareCapSen)
  });

  const REBATE_THRESHOLD_SEN = Number(activeParams.rebateThresholdSen);
  const INDIVIDUAL_REBATE_SEN = Number(activeParams.individualRebateSen);

  const TAX_BRACKETS = Object.freeze(
    activeParams.taxBrackets.map((row, idx, arr) => {
      const fromSen = idx === 0 ? 0 : Number(arr[idx - 1].upTo) * SEN_PER_RM;
      const toSenVal = row.upTo === null ? Infinity : Number(row.upTo) * SEN_PER_RM;
      return Object.freeze([fromSen, toSenVal, Number(row.rateNum)]);
    })
  );

  function parseUtcDate(isoDate) {
    const parsed = kit.parseStrictIsoDate(String(isoDate || '').trim());
    if (parsed.status !== 'ok') return null;
    return Date.UTC(parsed.value.year, parsed.value.month - 1, parsed.value.day);
  }

  function isReviewOverdue(referenceDate = new Date()) {
    const dueUtc = parseUtcDate(LAW_META.reviewDue);
    if (dueUtc === null) return false;
    const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
    if (Number.isNaN(ref.getTime())) return false;
    const refDayUtc = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());
    return refDayUtc >= dueUtc;
  }

  function toNumberSafe(bigVal) {
    if (bigVal === null || bigVal === undefined) return 0;
    return kit.toSafeIntegerOrThrow(bigVal);
  }

  function parseStrictMoneySen(rawValue, maxSen = MAX_SEN) {
    if (rawValue === '' || rawValue === null || rawValue === undefined) {
      return { status: 'ok', sen: 0, reason: null };
    }
    const str = typeof rawValue === 'number' && Number.isFinite(rawValue)
      ? String(rawValue)
      : String(rawValue);
    const parsed = kit.parseStrictInputNumber(str, {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: BigInt(maxSen)
    });
    if (parsed.status === 'missing') return { status: 'ok', sen: 0, reason: null };
    if (parsed.status !== 'ok') return { status: parsed.status, sen: null, reason: parsed.reason };
    return { status: 'ok', sen: toNumberSafe(parsed.value), reason: null };
  }

  function toSen(rmValue, capSen = MAX_SEN) {
    const strict = parseStrictMoneySen(rmValue, MAX_SEN);
    if (strict.status !== 'ok' || strict.sen === null) return 0;
    return Math.min(capSen, Math.max(0, strict.sen));
  }

  function toRm(sen) {
    return Math.round(Number(sen) || 0) / SEN_PER_RM;
  }

  function clampChildren(count) {
    const n = Math.floor(Number(count));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(10, n);
  }

  function normalizeEngineInputs(raw = {}) {
    const toStr = val => (val === null || val === undefined) ? '' : String(val);
    return {
      annualIncome: toStr(raw.annualIncome),
      epfLife: toStr(raw.epfLife),
      lifestyle: toStr(raw.lifestyle),
      medical: toStr(raw.medical),
      sspn: toStr(raw.sspn),
      sports: toStr(raw.sports),
      eduMedIns: toStr(raw.eduMedIns),
      parentsMed: toStr(raw.parentsMed),
      childcare: toStr(raw.childcare),
      childrenCount: toStr(raw.childrenCount === undefined || raw.childrenCount === null || raw.childrenCount === '' ? '0' : raw.childrenCount),
      spouseRelief: Boolean(raw.spouseRelief),
      zakat: toStr(raw.zakat)
    };
  }

  function normalizeInput(raw = {}) {
    return {
      annualIncomeSen: toSen(raw.annualIncome, MAX_SEN),
      epfLifeSen: toSen(raw.epfLife, RELIEF_CAPS.epfLife),
      lifestyleSen: toSen(raw.lifestyle, RELIEF_CAPS.lifestyle),
      medicalSen: toSen(raw.medical, RELIEF_CAPS.medical),
      sspnSen: toSen(raw.sspn, RELIEF_CAPS.sspn),
      sportsSen: toSen(raw.sports, RELIEF_CAPS.sports),
      eduMedInsSen: toSen(raw.eduMedIns, RELIEF_CAPS.eduMedIns),
      parentsMedSen: toSen(raw.parentsMed, RELIEF_CAPS.parentsMed),
      spouseEligible: Boolean(raw.spouseRelief),
      childrenCount: clampChildren(raw.childrenCount),
      childcareSen: toSen(raw.childcare, RELIEF_CAPS.childcare),
      zakatSen: toSen(raw.zakat, MAX_SEN)
    };
  }

  function calculateMyIncomeTax(rawInput = {}, options = {}) {
    const engineInput = normalizeEngineInputs(rawInput);
    const evalRes = engine.evaluate(engineInput, options);

    if (!evalRes.actionsAllowed || !evalRes.snapshot) {
      return {
        status: evalRes.status,
        errorField: evalRes.errorField,
        reason: evalRes.reason,
        actionsAllowed: false,
        ruleSetId: evalRes.ruleSetId,
        evaluationDate: evalRes.evaluationDate,
        reviewNotice: evalRes.reviewNotice,
        meta: LAW_META,
        inputSen: null,
        reliefs: null,
        claimedReliefsSen: null,
        effectiveReliefsSen: null,
        chargeableIncomeSen: null,
        bands: [],
        grossTaxSen: null,
        eligibleIndividualRebate: false,
        rawIndividualRebateSen: null,
        appliedIndividualRebateSen: null,
        appliedZakatRebateSen: null,
        totalRebateAppliedSen: null,
        netTaxPayableSen: null,
        monthlyTaxSen: null,
        afterTaxIncomeSen: null,
        effectiveRatePct: null,
        marginalRatePct: null,
        nearRebateCliff: false,
        excessOverRebateSen: 0
      };
    }

    const out = evalRes.snapshot.outputs;
    const annualIncomeSen = toNumberSafe(out.annualIncomeSen);
    const epfLifeSen = toNumberSafe(out.epfLifeSen);
    const lifestyleSen = toNumberSafe(out.lifestyleSen);
    const medicalSen = toNumberSafe(out.medicalSen);
    const sspnSen = toNumberSafe(out.sspnSen);
    const sportsSen = toNumberSafe(out.sportsSen);
    const eduMedInsSen = toNumberSafe(out.eduMedInsSen);
    const parentsMedSen = toNumberSafe(out.parentsMedSen);
    const spouseSen = toNumberSafe(out.spouseSen);
    const childrenSen = toNumberSafe(out.childrenSen);
    const childcareSen = toNumberSafe(out.childcareSen);
    const zakatSen = toNumberSafe(out.zakatSen);

    const claimedReliefsSen = toNumberSafe(out.claimedReliefsSen);
    const effectiveReliefsSen = toNumberSafe(out.effectiveReliefsSen);
    const chargeableIncomeSen = toNumberSafe(out.chargeableIncomeSen);
    const grossTaxSen = toNumberSafe(out.grossTaxSen);
    const eligibleIndividualRebate = Boolean(out.eligibleIndividualRebate);
    const rawIndividualRebateSen = toNumberSafe(out.rawIndividualRebateSen);
    const appliedIndividualRebateSen = toNumberSafe(out.appliedIndividualRebateSen);
    const appliedZakatRebateSen = toNumberSafe(out.appliedZakatRebateSen);
    const totalRebateAppliedSen = toNumberSafe(out.totalRebateAppliedSen);
    const netTaxPayableSen = toNumberSafe(out.netTaxPayableSen);
    const monthlyTaxSen = toNumberSafe(out.monthlyTaxSen);
    const afterTaxIncomeSen = toNumberSafe(out.afterTaxIncomeSen);
    const marginalRateBp = toNumberSafe(out.marginalRateBp);
    const nearRebateCliff = Boolean(out.nearRebateCliff);
    const excessOverRebateSen = toNumberSafe(out.excessOverRebateSen);

    const rawBreakdown = evalRes.outputs.grossTaxSen?.breakdown || [];
    const bands = rawBreakdown.map(row => ({
      fromSen: toNumberSafe(row.scaledFrom),
      toSen: row.scaledUpTo === null ? Infinity : toNumberSafe(row.scaledUpTo),
      ratePct: toNumberSafe(row.rateNum) / 100,
      sliceSen: toNumberSafe(row.taxable),
      taxSen: toNumberSafe(row.charge)
    }));

    const effectiveRatePct = annualIncomeSen > 0
      ? (netTaxPayableSen / annualIncomeSen) * 100
      : 0;

    return {
      status: 'ok',
      errorField: null,
      reason: null,
      actionsAllowed: true,
      ruleSetId: evalRes.ruleSetId,
      evaluationDate: evalRes.evaluationDate,
      reviewNotice: evalRes.reviewNotice,
      meta: LAW_META,
      inputSen: {
        annualIncomeSen,
        epfLifeSen,
        lifestyleSen,
        medicalSen,
        sspnSen,
        sportsSen,
        eduMedInsSen,
        parentsMedSen,
        spouseEligible: spouseSen > 0,
        childrenCount: childrenSen / RELIEF_CAPS.childPerUnit,
        childcareSen,
        zakatSen
      },
      reliefs: {
        individualSen: RELIEF_CAPS.individual,
        epfLifeSen,
        lifestyleSen,
        medicalSen,
        sspnSen,
        sportsSen,
        eduMedInsSen,
        parentsMedSen,
        spouseSen,
        childrenSen,
        childcareSen
      },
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
      marginalRatePct: marginalRateBp / 100,
      nearRebateCliff,
      excessOverRebateSen
    };
  }

  const STATE_FIELD_KEYS = Object.freeze([
    'annualIncome', 'epfLife', 'lifestyle', 'medical', 'sspn',
    'sports', 'eduMedIns', 'parentsMed', 'childcare', 'childrenCount',
    'zakat', 'spouseRelief'
  ]);

  function transformLegacyStateToV2(v1) {
    if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
      throw new TypeError('Invalid legacy state payload');
    }
    const fields = {};
    for (const key of STATE_FIELD_KEYS) {
      if (key === 'spouseRelief') {
        fields[key] = Boolean(v1[key]);
      } else {
        fields[key] = v1[key] === undefined || v1[key] === null ? '0' : String(v1[key]);
      }
    }
    return {
      schemaVersion: 2,
      appId: 'my-income-tax',
      fields
    };
  }

  function validateV2State(v2) {
    if (!v2 || typeof v2 !== 'object' || v2.schemaVersion !== 2 || v2.appId !== 'my-income-tax') {
      return false;
    }
    if (!v2.fields || typeof v2.fields !== 'object' || Array.isArray(v2.fields)) {
      return false;
    }
    for (const key of STATE_FIELD_KEYS) {
      if (!Object.hasOwn(v2.fields, key)) return false;
      if (key === 'spouseRelief' && typeof v2.fields[key] !== 'boolean') return false;
      if (key !== 'spouseRelief' && typeof v2.fields[key] !== 'string') return false;
    }
    return true;
  }

  function projectV2ToV1State(v2) {
    if (!validateV2State(v2)) return { lossless: false, v1State: null };
    return { lossless: true, v1State: { ...v2.fields } };
  }

  const api = {
    LAW_META,
    RELIEF_CAPS,
    TAX_BRACKETS,
    REBATE_THRESHOLD_SEN,
    INDIVIDUAL_REBATE_SEN,
    MAX_RM,
    MAX_SEN,
    parseStrictMoneySen,
    toSen,
    toRm,
    parseUtcDate,
    isReviewOverdue,
    normalizeInput,
    calculateMyIncomeTax,
    transformLegacyStateToV2,
    validateV2State,
    projectV2ToV1State,
    engine,
    descriptor
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.MyTaxCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
