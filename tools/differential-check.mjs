// Standalone 1,200-case Three-Way Shadow Differential, Property, Metamorphic,
// Mutation, and Migration/Rollback verification for my-income-tax.
// Self-contained (zero external webapp-kit path references per R236).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const legacy = require('./calculator-kit/legacy-calc-baseline.cjs');
const kit = require('../calc-kit.js');
const descriptor = require('../calc-descriptor.js');
const nextCalc = require('../calc.js');
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

function createPrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0);
    },
    int(min, max) {
      return min + (this.next() % (max - min + 1));
    },
    bool() {
      return (this.next() & 1) === 1;
    }
  };
}

function fmtMoney(sen) {
  const whole = Math.floor(sen / 100);
  const frac = sen % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, '0')}`;
}

function baseInput(overrides = {}) {
  return {
    annualIncome: '0',
    epfLife: '0',
    lifestyle: '0',
    medical: '0',
    sspn: '0',
    sports: '0',
    eduMedIns: '0',
    parentsMed: '0',
    childcare: '0',
    childrenCount: '0',
    spouseRelief: false,
    zakat: '0',
    ...overrides
  };
}

function projectResult(r) {
  if (r.actionsAllowed === false) {
    return { valid: false, status: r.status, errorField: r.errorField };
  }
  return {
    valid: true,
    claimedReliefsSen: r.claimedReliefsSen,
    effectiveReliefsSen: r.effectiveReliefsSen,
    chargeableIncomeSen: r.chargeableIncomeSen,
    grossTaxSen: r.grossTaxSen,
    eligibleIndividualRebate: r.eligibleIndividualRebate,
    rawIndividualRebateSen: r.rawIndividualRebateSen,
    appliedIndividualRebateSen: r.appliedIndividualRebateSen,
    appliedZakatRebateSen: r.appliedZakatRebateSen,
    totalRebateAppliedSen: r.totalRebateAppliedSen,
    netTaxPayableSen: r.netTaxPayableSen,
    monthlyTaxSen: r.monthlyTaxSen,
    afterTaxIncomeSen: r.afterTaxIncomeSen,
    marginalRateBp: Math.round(r.marginalRatePct * 100),
    nearRebateCliff: r.nearRebateCliff,
    excessOverRebateSen: r.excessOverRebateSen
  };
}

const rng = createPrng(20270101);
const cases = [];

// 1. 15% Representative normal cases (180)
const sampleIncomes = [18000, 29000, 42000, 50000, 60000, 72000, 96000, 120000, 150000, 240000, 300000, 500000, 850000, 1800000, 2600000];
for (let i = 0; i < 180; i++) {
  const inc = sampleIncomes[i % sampleIncomes.length] + rng.int(0, 999);
  cases.push({
    bucket: 'representative',
    id: `rep-${i + 1}`,
    input: baseInput({
      annualIncome: String(inc),
      epfLife: String(rng.int(0, 7000)),
      lifestyle: String(rng.int(0, 2500)),
      medical: String(i % 3 === 0 ? rng.int(0, 10000) : 0),
      sspn: String(i % 4 === 0 ? rng.int(0, 8000) : 0),
      sports: String(i % 5 === 0 ? rng.int(0, 1000) : 0),
      eduMedIns: String(i % 4 === 1 ? rng.int(0, 4000) : 0),
      parentsMed: String(i % 5 === 2 ? rng.int(0, 8000) : 0),
      childcare: String(i % 6 === 0 ? rng.int(0, 3000) : 0),
      childrenCount: String(i % 3 === 0 ? rng.int(0, 4) : 0),
      spouseRelief: i % 5 === 0,
      zakat: String(i % 4 === 0 ? rng.int(0, 2000) : 0)
    })
  });
}

// 2. 25% Bracket, cliff, rounding & relief-cap boundaries (300)
const bracketRm = [0, 5000, 20000, 35000, 38000, 50000, 70000, 100000, 400000, 600000, 2000000];
const deltasSen = [-100, -1, 0, 1, 100];
for (const bRm of bracketRm) {
  for (const dSen of deltasSen) {
    const chgSen = Math.max(0, bRm * 100 + dSen);
    cases.push({
      bucket: 'boundary',
      id: `bnd-${bRm}-${dSen}`,
      input: baseInput({ annualIncome: fmtMoney(900000 + chgSen) })
    });
  }
}
const capSpecs = [
  ['epfLife', 7000], ['lifestyle', 2500], ['medical', 10000], ['sspn', 8000],
  ['sports', 1000], ['eduMedIns', 4000], ['parentsMed', 8000], ['childcare', 3000]
];
for (const [k, cap] of capSpecs) {
  for (const val of [0, cap * 100 - 1, cap * 100, cap * 100 + 1, cap * 100 + 500000]) {
    cases.push({
      bucket: 'boundary',
      id: `cap-${k}-${val}`,
      input: baseInput({ annualIncome: '120000', [k]: fmtMoney(val) })
    });
  }
}
while (cases.filter(c => c.bucket === 'boundary').length < 300) {
  const idx = cases.filter(c => c.bucket === 'boundary').length;
  const chgSen = 3500000 + (idx % 200) * 1500 - 150000;
  const incSen = Math.max(0, 900000 + chgSen);
  cases.push({
    bucket: 'boundary',
    id: `cliff-${idx}`,
    input: baseInput({
      annualIncome: fmtMoney(incSen),
      zakat: fmtMoney(idx % 3 === 0 ? rng.int(0, 80000) : 0)
    })
  });
}

// 3. 25% Fixed-seed PRNG valid cases with sen fractions (300)
for (let i = 0; i < 300; i++) {
  const useBig = i % 10 === 0;
  const incSen = useBig ? rng.int(200000000, 999999999) : rng.int(0, 30000000);
  cases.push({
    bucket: 'random',
    id: `rnd-${i + 1}`,
    input: baseInput({
      annualIncome: fmtMoney(incSen),
      epfLife: fmtMoney(rng.int(0, 1200000)),
      lifestyle: fmtMoney(rng.int(0, 400000)),
      medical: fmtMoney(rng.int(0, 1500000)),
      sspn: fmtMoney(rng.int(0, 1200000)),
      sports: fmtMoney(rng.int(0, 200000)),
      eduMedIns: fmtMoney(rng.int(0, 600000)),
      parentsMed: fmtMoney(rng.int(0, 1200000)),
      childcare: fmtMoney(rng.int(0, 500000)),
      childrenCount: String(rng.int(0, 10)),
      spouseRelief: rng.bool(),
      zakat: fmtMoney(rng.int(0, 500000))
    })
  });
}

// 4. 15% Empty / Negative / Malformed / Extreme invalid cases (180)
const invalidValues = [
  '-1', '-1234', '−1,234', '－500', '1,23', '1,2,3', '1.234', '1.2.3',
  'abc', '1e5', '100000000.01', '999999999'
];
const moneyKeys = ['annualIncome', 'epfLife', 'lifestyle', 'medical', 'sspn', 'sports', 'eduMedIns', 'parentsMed', 'childcare', 'zakat'];
let invIdx = 0;
for (const k of moneyKeys) {
  for (const val of invalidValues) {
    cases.push({
      bucket: 'invalid',
      id: `inv-${k}-${invIdx++}`,
      expectInvalid: true,
      input: baseInput({ annualIncome: '72000', [k]: val })
    });
  }
}
for (const badChild of ['-1', '11', '99', '1.5', 'abc', '−2']) {
  cases.push({
    bucket: 'invalid',
    id: `inv-children-${invIdx++}`,
    expectInvalid: true,
    input: baseInput({ annualIncome: '72000', childrenCount: badChild })
  });
}
while (cases.filter(c => c.bucket === 'invalid').length < 180) {
  const k = moneyKeys[invIdx % moneyKeys.length];
  cases.push({
    bucket: 'invalid',
    id: `empty-ok-${invIdx++}`,
    expectInvalid: false,
    input: baseInput({ annualIncome: k === 'annualIncome' ? '' : '72000', [k]: '' })
  });
}

// 5. 15% Conservation & Metamorphic cases (180)
for (let i = 0; i < 180; i++) {
  const incSen = rng.int(0, 50000000);
  cases.push({
    bucket: 'property',
    id: `prop-${i + 1}`,
    input: baseInput({
      annualIncome: fmtMoney(incSen),
      epfLife: fmtMoney(rng.int(0, 900000)),
      lifestyle: fmtMoney(rng.int(0, 350000)),
      zakat: fmtMoney(rng.int(0, 1000000)),
      childrenCount: String(rng.int(0, 10)),
      spouseRelief: rng.bool()
    })
  });
}

// 6. 5% Historical defect recovery sequence + oracle cases (60)
const seqValues = ['53500.01', '-1,234', '−1,234', '0', '', '53500', '53500.01', '72,000', '44,000.00', '44,000.01'];
for (let i = 0; i < 60; i++) {
  const val = seqValues[i % seqValues.length];
  cases.push({
    bucket: 'sequence',
    id: `seq-${i + 1}`,
    expectInvalid: val === '-1,234' || val === '−1,234',
    input: baseInput({ annualIncome: val })
  });
}

assert.equal(cases.length, 1200, 'Expected exactly 1,200 synthetic cases');

// Run 1,200-case Shadow Differential + Properties
let dualMatched = 0;
let legacyBugsFixed = 0;
let unresolved = 0;
let propertyChecks = 0;

for (const c of cases) {
  const legacyRes = projectResult(legacy.calculateMyIncomeTax(c.input));
  const kitRes = projectResult(nextCalc.calculateMyIncomeTax(c.input));

  if (c.expectInvalid) {
    assert.equal(kitRes.valid, false, `New engine failed to reject ${c.id}: ${JSON.stringify(c.input)}`);
    assert.equal(legacyRes.valid, true, `Legacy baseline unexpectedly rejected ${c.id}`);
    legacyBugsFixed += 1;
    continue;
  }

  assert.equal(kitRes.valid, true, `New engine rejected valid case ${c.id}: ${JSON.stringify(c.input)} (${kitRes.errorField}:${kitRes.reason})`);
  if (JSON.stringify(legacyRes) === JSON.stringify(kitRes)) {
    dualMatched += 1;
  } else {
    unresolved += 1;
    console.error('DIFF', c.id, c.input, { legacyRes, kitRes });
  }

  // Conservation invariants on every valid case
  const full = nextCalc.calculateMyIncomeTax(c.input);
  const sumBands = full.bands.reduce((acc, b) => acc + b.taxSen, 0);
  assert.equal(sumBands, full.grossTaxSen, `Band conservation failed on ${c.id}`);
  assert.equal(full.effectiveReliefsSen + full.chargeableIncomeSen, full.inputSen.annualIncomeSen, `Relief conservation failed on ${c.id}`);
  assert.equal(full.grossTaxSen - full.appliedIndividualRebateSen - full.appliedZakatRebateSen, full.netTaxPayableSen, `Rebate conservation failed on ${c.id}`);
  assert.equal(full.afterTaxIncomeSen + full.netTaxPayableSen, full.inputSen.annualIncomeSen, `After-tax conservation failed on ${c.id}`);
  // Metamorphic: adding RM 0.00 optional relief leaves result identical
  const withZero = nextCalc.calculateMyIncomeTax({ ...c.input, medical: c.input.medical || '0', sports: c.input.sports || '0' });
  assert.equal(withZero.netTaxPayableSen, full.netTaxPayableSen, `Zero-relief invariance failed on ${c.id}`);
  propertyChecks += 5;
}

// Verify all independent Oracle cases against BOTH engines
let oracleVerified = 0;
for (const oc of oracleDoc.cases) {
  const full = nextCalc.calculateMyIncomeTax(oc.input);
  const leg = legacy.calculateMyIncomeTax(oc.input);
  assert.equal(full.actionsAllowed, true);
  for (const [k, v] of Object.entries(oc.expected)) {
    const getField = res => {
      if (k === 'marginalRateBp') return String(Math.round(res.marginalRatePct * 100));
      if (Object.hasOwn(res, k)) return String(res[k]);
      if (Object.hasOwn(res.reliefs, k)) return String(res.reliefs[k]);
      if (Object.hasOwn(res.inputSen, k)) return String(res.inputSen[k]);
      return undefined;
    };
    const want = String(v);
    assert.equal(getField(full), want, `Oracle ${oc.id} new engine mismatch on ${k}`);
    assert.equal(getField(leg), want, `Oracle ${oc.id} legacy engine mismatch on ${k}`);
  }
  oracleVerified += 1;
}

// Deliberate mutation checks (isolated clones)
let mutationsCaught = 0;
const expectThrows = (name, fn) => {
  let failed = false;
  try { fn(); } catch { failed = true; }
  assert.equal(failed, true, `Mutation ${name} survived!`);
  mutationsCaught += 1;
};

expectThrows('M1-flip-bracket-rate', () => {
  const m = structuredClone(descriptor);
  m.params.my2025_2026.taxBrackets[3].rateNum = '700';
  const e = kit.createCalculatorEngine(m);
  const r = e.evaluate(baseInput({ annualIncome: '44001' }));
  assert.equal(String(r.snapshot.outputs.netTaxPayableSen), '60006');
});
expectThrows('M2-rebate-threshold-off-by-one', () => {
  const m = structuredClone(descriptor);
  m.params.my2025_2026.rebateThresholdSen = '3499999';
  const e = kit.createCalculatorEngine(m);
  const r = e.evaluate(baseInput({ annualIncome: '44000' }));
  assert.equal(String(r.snapshot.outputs.netTaxPayableSen), '20000');
});
expectThrows('M3-reject-negative-allowed', () => {
  const p = kit.parseStrictInputNumber('-1234', { digits: 2, signed: false });
  assert.equal(p.status, 'ok');
});
expectThrows('M4-stale-year-ruleSet', () => {
  const e = kit.createCalculatorEngine(descriptor);
  const r = e.evaluate(baseInput({ annualIncome: '72000' }), { evaluationDate: '2027-01-01' });
  assert.equal(r.actionsAllowed, true);
});
expectThrows('M5-dag-cycle', () => {
  const m = structuredClone(descriptor);
  m.nodes.push(
    { id: 'c1', op: 'math.add', args: ['$n.c2', { int: '1' }] },
    { id: 'c2', op: 'math.add', args: ['$n.c1', { int: '1' }] }
  );
  kit.createCalculatorEngine(m);
});

// Bidirectional state migration & rollback drill (v1 -> v2 -> edit -> rollback v1 -> v1 edit -> re-upgrade v2)
const v1Seed = baseInput({ annualIncome: '72,000', epfLife: '7,000', lifestyle: '2,500', childrenCount: '2', spouseRelief: true });
const v2Step1 = nextCalc.transformLegacyStateToV2(v1Seed);
assert.equal(nextCalc.validateV2State(v2Step1), true);
const v2Edited = { ...v2Step1, fields: { ...v2Step1.fields, medical: '3,200', zakat: '400' } };
assert.equal(nextCalc.validateV2State(v2Edited), true);
const rb = nextCalc.projectV2ToV1State(v2Edited);
assert.equal(rb.lossless, true);
const v1EditedAfterRb = { ...rb.v1State, annualIncome: '95,000', childcare: '1,500' };
const v2Reupgraded = nextCalc.transformLegacyStateToV2(v1EditedAfterRb);
assert.equal(nextCalc.validateV2State(v2Reupgraded), true);
assert.deepEqual(v2Reupgraded.fields, v1EditedAfterRb);

assert.equal(unresolved, 0, `Unresolved diffs: ${unresolved}`);
console.log(JSON.stringify({
  ok: true,
  totalCases: cases.length,
  dualMatched,
  legacyBugsFixed,
  unresolved,
  oracleVerified,
  propertyChecks,
  mutationsCaught,
  migrationRollbackDrill: 'passed'
}, null, 2));
