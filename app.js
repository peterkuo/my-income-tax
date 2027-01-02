'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG_KEY = 'my-income-tax.language';
const STORAGE_STATE_KEY = 'my-income-tax.state';
const {
  LAW_META,
  isReviewOverdue,
  calculateMyIncomeTax,
  parseStrictMoneySen,
  toRm
} = MyTaxCalc;

const DEFAULT_STATE = Object.freeze({
  annualIncome: '72,000',
  epfLife: '7,000',
  lifestyle: '2,500',
  medical: '0',
  sspn: '0',
  sports: '0',
  eduMedIns: '0',
  parentsMed: '0',
  childcare: '0',
  childrenCount: '0',
  zakat: '0',
  spouseRelief: false
});

const MONEY_FIELDS = [
  { id: 'annualIncome', key: 'annualIncome', cap: null },
  { id: 'epfLife', key: 'epfLife', cap: 7000, noteId: 'epfLifeCapNote' },
  { id: 'lifestyle', key: 'lifestyle', cap: 2500, noteId: 'lifestyleCapNote' },
  { id: 'medical', key: 'medical', cap: 10000, noteId: 'medicalCapNote' },
  { id: 'sspn', key: 'sspn', cap: 8000, noteId: 'sspnCapNote' },
  { id: 'sports', key: 'sports', cap: 1000, noteId: 'sportsCapNote' },
  { id: 'eduMedIns', key: 'eduMedIns', cap: 4000, noteId: 'eduMedInsCapNote' },
  { id: 'parentsMed', key: 'parentsMed', cap: 8000, noteId: 'parentsMedCapNote' },
  { id: 'childcare', key: 'childcare', cap: 3000, noteId: 'childcareCapNote' },
  { id: 'zakat', key: 'zakat', cap: null }
];

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoHandler = null;
let activeTab = 'inputs';
let state = { ...DEFAULT_STATE };
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));

try {
  choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG_KEY));
} catch {}

try {
  const saved = localStorage.getItem(STORAGE_STATE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      state = { ...DEFAULT_STATE, ...parsed };
    }
  }
} catch {
  const fatalBanner = el('fatalBanner');
  if (fatalBanner) fatalBanner.hidden = false;
}

el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatRm(sen, withNeg = false) {
  const abs = Math.abs(Math.round(sen || 0));
  const rm = (abs / 100).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return (withNeg && abs > 0 ? '− ' : '') + 'RM ' + rm;
}

function formatRmPlain(sen) {
  return (Math.round(sen || 0) / 100).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatPct(pct, decimals = 2) {
  return Number(pct || 0).toFixed(decimals).replace(/\.00$/, '') + '%';
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (typeof options.onUndo === 'function') {
    undoHandler = options.onUndo;
    toastUndo.hidden = false;
  } else {
    undoHandler = null;
    toastUndo.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    hideToast();
  }, options.durationMs || (undoHandler ? 4200 : 1900));
}

function hideToast() {
  clearTimeout(toastTimer);
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
  undoHandler = null;
}

toastUndo.onclick = () => {
  const fn = undoHandler;
  hideToast();
  if (typeof fn === 'function') fn();
};

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {}
}

function syncInputsFromState() {
  for (const field of MONEY_FIELDS) {
    const input = el(field.id);
    if (input) input.value = String(state[field.key] ?? '0');
  }
  el('childrenCount').value = String(state.childrenCount ?? '0');
  const toggle = el('spouseToggle');
  toggle.setAttribute('aria-checked', state.spouseRelief ? 'true' : 'false');
}

function updateReviewBanner(t) {
  const banner = el('lawReviewBanner');
  const textNode = el('lawReviewText');
  if (!banner || !textNode) return;
  const overdue = isReviewOverdue(new Date());
  if (overdue) {
    textNode.textContent = t.reviewWarning.replace('{year}', LAW_META.taxYear);
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

function switchTab(tabName) {
  activeTab = tabName === 'results' ? 'results' : 'inputs';
  const isInputs = activeTab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(isInputs));
  el('tabResults').setAttribute('aria-selected', String(!isInputs));
  el('panelInputs').classList.toggle('is-active', isInputs);
  el('panelResults').classList.toggle('is-active', !isInputs);
}

function formatValidationMessage(fieldId, reason, t) {
  if (fieldId === 'childrenCount') return t.invalidChildren;
  if (reason === 'negative-not-allowed' || reason === 'below-hard-min' || reason === 'below-min') {
    return t.invalidNegative;
  }
  if (reason === 'above-hard-max' || reason === 'above-max' || reason === 'precision-limit') {
    return t.invalidRange;
  }
  return t.invalidFormat;
}

function clearFieldErrors() {
  for (const node of document.querySelectorAll('.field-error')) node.remove();
  for (const box of document.querySelectorAll('.money-box.is-invalid')) box.classList.remove('is-invalid');
  for (const field of document.querySelectorAll('[aria-invalid="true"]')) {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-errormessage');
  }
}

function showFieldError(fieldId, message) {
  const input = el(fieldId);
  if (!input) return;
  const box = input.closest('.money-box');
  if (box) box.classList.add('is-invalid');
  input.setAttribute('aria-invalid', 'true');
  const errId = 'err_' + fieldId;
  input.setAttribute('aria-errormessage', errId);
  let errNode = el(errId);
  if (!errNode) {
    errNode = document.createElement('p');
    errNode.id = errId;
    errNode.className = 'field-error';
    errNode.setAttribute('role', 'alert');
    (box || input).insertAdjacentElement('afterend', errNode);
  }
  errNode.textContent = message;
}

function renderCalculation() {
  const code = activeLang();
  const t = messages[code];
  const res = calculateMyIncomeTax(state);
  const validationBanner = el('validationBanner');
  const copyBtn = el('copySummary');
  const printBtn = el('printBtn');
  const heroAmount = el('netTaxPayable');

  clearFieldErrors();

  // Spouse toggle pill text
  el('spouseState').textContent = state.spouseRelief ? t.spouseOn : t.spouseOff;

  if (!res.actionsAllowed) {
    const fieldId = res.errorField || 'annualIncome';
    const errMsg = formatValidationMessage(fieldId, res.reason, t);
    showFieldError(fieldId, errMsg);
    if (fieldId !== 'annualIncome' && el('optionalReliefs')?.contains(el(fieldId))) {
      el('optionalReliefs').open = true;
    }

    if (validationBanner) {
      validationBanner.textContent = `${errMsg} ${t.invalidResultHint}`;
      validationBanner.hidden = false;
    }

    heroAmount.textContent = '—';
    heroAmount.classList.add('is-retracted');
    el('tabSummaryChip').textContent = '—';
    el('monthlyTax').textContent = '—';
    el('effectiveRate').textContent = '—';
    el('marginalRate').textContent = '—';
    el('afterTaxIncome').textContent = '—';

    const badge = el('taxBadge');
    badge.textContent = t.invalidStatus;
    badge.classList.add('is-error');
    badge.hidden = false;

    el('taxNotices').replaceChildren();
    el('flowGrossVal').textContent = '—';
    el('flowReliefsVal').textContent = '—';
    el('flowChargeableVal').textContent = '—';
    el('flowGrossTaxVal').textContent = '—';
    el('flowRebateRow').hidden = true;
    el('flowZakatRow').hidden = true;
    el('flowNetTaxVal').textContent = '—';
    el('breakdownBody').replaceChildren();

    for (const btn of document.querySelectorAll('.chip-btn[data-income]')) {
      btn.classList.remove('is-active');
    }
    for (const field of MONEY_FIELDS) {
      if (field.noteId && el(field.noteId)) el(field.noteId).hidden = true;
    }
    if (copyBtn) copyBtn.disabled = true;
    if (printBtn) printBtn.disabled = true;
    return;
  }

  if (validationBanner) {
    validationBanner.textContent = '';
    validationBanner.hidden = true;
  }
  heroAmount.classList.remove('is-retracted');
  if (copyBtn) copyBtn.disabled = false;
  if (printBtn) printBtn.disabled = false;

  // Sync preset active pill
  const currentIncomeSen = res.inputSen.annualIncomeSen;
  for (const btn of document.querySelectorAll('.chip-btn[data-income]')) {
    const targetSen = Number(btn.dataset.income) * 100;
    btn.classList.toggle('is-active', currentIncomeSen === targetSen);
  }

  // Cap notices for individual relief fields
  for (const field of MONEY_FIELDS) {
    if (!field.cap || !field.noteId) continue;
    const note = el(field.noteId);
    const parsed = parseStrictMoneySen(state[field.key], 100_000_000 * 100);
    if (parsed.status === 'ok' && parsed.sen > field.cap * 100) {
      note.textContent = t.capAppliedNote.replace('{cap}', 'RM ' + field.cap.toLocaleString('en-MY'));
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }

  // Hero & mobile tab chip
  heroAmount.textContent = formatRm(res.netTaxPayableSen);
  el('tabSummaryChip').textContent = 'RM ' + Math.round(toRm(res.netTaxPayableSen)).toLocaleString('en-MY');
  el('monthlyTax').textContent = formatRm(res.monthlyTaxSen);
  el('effectiveRate').textContent = formatPct(res.effectiveRatePct, 2);
  el('marginalRate').textContent = formatPct(res.marginalRatePct, 0);
  el('afterTaxIncome').textContent = formatRm(res.afterTaxIncomeSen);

  const badge = el('taxBadge');
  badge.classList.remove('is-error');
  if (res.appliedIndividualRebateSen > 0) {
    badge.textContent = t.badgeRebate400;
    badge.hidden = false;
  } else if (res.chargeableIncomeSen > 0 && res.netTaxPayableSen === 0) {
    badge.textContent = t.badgeTaxFree;
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }

  // Smart notices (RM 35k cliff or rebate eligibility)
  const notices = el('taxNotices');
  notices.replaceChildren();
  if (res.nearRebateCliff) {
    const box = document.createElement('div');
    box.className = 'notice-box is-warn';
    const excess = formatRmPlain(res.excessOverRebateSen);
    box.textContent = t.cliffAlert.replaceAll('{excess}', excess);
    notices.append(box);
  } else if (res.eligibleIndividualRebate && res.grossTaxSen > 0) {
    const box = document.createElement('div');
    box.className = 'notice-box is-ok';
    box.textContent = t.rebateNote;
    notices.append(box);
  }

  // Computation flow
  el('flowGrossVal').textContent = formatRm(res.inputSen.annualIncomeSen);
  el('flowReliefsVal').textContent = formatRm(res.effectiveReliefsSen, true);
  el('flowChargeableVal').textContent = formatRm(res.chargeableIncomeSen);
  el('flowGrossTaxVal').textContent = formatRm(res.grossTaxSen);

  const rebateRow = el('flowRebateRow');
  rebateRow.hidden = res.appliedIndividualRebateSen === 0;
  el('flowRebateVal').textContent = formatRm(res.appliedIndividualRebateSen, true);

  const zakatRow = el('flowZakatRow');
  zakatRow.hidden = res.appliedZakatRebateSen === 0;
  el('flowZakatVal').textContent = formatRm(res.appliedZakatRebateSen, true);

  el('flowNetTaxVal').textContent = formatRm(res.netTaxPayableSen);

  // Breakdown table
  const tbody = el('breakdownBody');
  tbody.replaceChildren();
  for (const b of res.bands) {
    const tr = document.createElement('tr');
    tr.className = b.sliceSen > 0 ? 'is-active' : 'is-unused';

    const fromRm = Math.round(toRm(b.fromSen)).toLocaleString('en-MY');
    const bandLabel = b.toSen === Infinity
      ? t.bandExceeding.replace('{from}', fromRm)
      : `${fromRm} – ${Math.round(toRm(b.toSen)).toLocaleString('en-MY')}`;

    const tdBand = document.createElement('td');
    tdBand.dir = 'ltr';
    tdBand.textContent = bandLabel;

    const tdSlice = document.createElement('td');
    tdSlice.className = 'num';
    tdSlice.dir = 'ltr';
    tdSlice.textContent = formatRmPlain(b.sliceSen);

    const tdRate = document.createElement('td');
    tdRate.className = 'num';
    tdRate.dir = 'ltr';
    tdRate.textContent = formatPct(b.ratePct, 0);

    const tdTax = document.createElement('td');
    tdTax.className = 'num';
    tdTax.dir = 'ltr';
    tdTax.textContent = formatRmPlain(b.taxSen);

    tr.append(tdBand, tdSlice, tdRate, tdTax);
    tbody.append(tr);
  }
}

function translate() {
  const code = activeLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';

  el('language').setAttribute('aria-label', t.language);
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  el('clearIncome').setAttribute('aria-label', t.clearIncomeAria);

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }

  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'my-income-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  updateReviewBanner(t);
  renderCalculation();
}

function buildPlainSummary() {
  const t = messages[activeLang()];
  const res = calculateMyIncomeTax(state);
  if (!res.actionsAllowed) return '';
  const lines = [
    `${t.appTitle} (${LAW_META.taxYear})`,
    `${t.flowGrossIncome}: ${formatRm(res.inputSen.annualIncomeSen)}`,
    `${t.flowLessReliefs}: ${formatRm(res.effectiveReliefsSen)}`,
    `${t.flowChargeable}: ${formatRm(res.chargeableIncomeSen)}`,
    `${t.flowGrossTax}: ${formatRm(res.grossTaxSen)}`
  ];
  if (res.appliedIndividualRebateSen > 0) {
    lines.push(`${t.flowRebate400}: −${formatRm(res.appliedIndividualRebateSen)}`);
  }
  if (res.appliedZakatRebateSen > 0) {
    lines.push(`${t.flowZakat}: −${formatRm(res.appliedZakatRebateSen)}`);
  }
  lines.push(
    `${t.flowNetTax}: ${formatRm(res.netTaxPayableSen)} (${formatPct(res.effectiveRatePct, 2)} eff., ${formatPct(res.marginalRatePct, 0)} marginal)`,
    `${t.metricMonthly}: ${formatRm(res.monthlyTaxSen)}`,
    t.disclaimerMain
  );
  return lines.join('\n');
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

// Event wiring
for (const field of MONEY_FIELDS) {
  const input = el(field.id);
  if (!input) continue;
  input.oninput = () => {
    state[field.key] = input.value;
    saveState();
    renderCalculation();
  };
}

el('childrenCount').oninput = e => {
  state.childrenCount = e.target.value;
  saveState();
  renderCalculation();
};

el('spouseToggle').onclick = () => {
  state.spouseRelief = !state.spouseRelief;
  el('spouseToggle').setAttribute('aria-checked', state.spouseRelief ? 'true' : 'false');
  saveState();
  renderCalculation();
};

el('clearIncome').onclick = () => {
  const prevState = { ...state };
  state.annualIncome = '';
  syncInputsFromState();
  saveState();
  renderCalculation();
  el('annualIncome').focus();
  showToast(messages[activeLang()].clearedNotice, {
    onUndo: () => {
      state = prevState;
      syncInputsFromState();
      saveState();
      renderCalculation();
    }
  });
};

for (const btn of document.querySelectorAll('.chip-btn[data-income]')) {
  btn.onclick = () => {
    const val = Number(btn.dataset.income).toLocaleString('en-MY');
    state.annualIncome = val;
    syncInputsFromState();
    saveState();
    renderCalculation();
  };
}

el('tabInputs').onclick = () => switchTab('inputs');
el('tabResults').onclick = () => switchTab('results');

el('copySummary').onclick = async () => {
  const t = messages[activeLang()];
  const summary = buildPlainSummary();
  if (!summary) return;
  const ok = await copyText(summary);
  showToast(ok ? t.copied : t.copyFailed);
};

el('printBtn').onclick = () => {
  const res = calculateMyIncomeTax(state);
  if (!res.actionsAllowed) return;
  window.print();
};

el('loadSampleBtn').onclick = () => {
  const prevState = { ...state };
  state = { ...DEFAULT_STATE };
  syncInputsFromState();
  saveState();
  renderCalculation();
  showToast(messages[activeLang()].sampleLoaded, {
    onUndo: () => {
      state = prevState;
      syncInputsFromState();
      saveState();
      renderCalculation();
    }
  });
};

el('resetBtn').onclick = () => {
  const prevState = { ...state };
  state = {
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
    zakat: '0',
    spouseRelief: false
  };
  syncInputsFromState();
  saveState();
  renderCalculation();
  showToast(messages[activeLang()].resetDone, {
    onUndo: () => {
      state = prevState;
      syncInputsFromState();
      saveState();
      renderCalculation();
    }
  });
};

el('fatalRecoverBtn').onclick = () => {
  try { localStorage.removeItem(STORAGE_STATE_KEY); } catch {}
  state = { ...DEFAULT_STATE };
  syncInputsFromState();
  renderCalculation();
  const fatalBanner = el('fatalBanner');
  if (fatalBanner) fatalBanner.hidden = true;
  showToast(messages[activeLang()].resetDone);
};

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG_KEY, choice);
    else localStorage.removeItem(STORAGE_LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[activeLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const text = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(text);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

syncInputsFromState();
translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
