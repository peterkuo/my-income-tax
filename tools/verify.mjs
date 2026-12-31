import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isReviewOverdue,
  calculateMyIncomeTax
} = require('../calc.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('LAW_META & Malaysia LHDN YA 2025-2026 progressive brackets + RM400 rebate', () => {
  assert.equal(LAW_META.region, 'MY');
  assert.equal(LAW_META.taxYear, '2025-2026');
  assert.equal(LAW_META.effectiveFrom, '2025-01-01');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.ok(LAW_META.authority.includes('LHDN'));
  assert.ok(LAW_META.officialUrl.startsWith('https://'));

  assert.equal(isReviewOverdue(new Date('2026-12-27T00:00:00Z')), false);
  assert.equal(isReviewOverdue(new Date('2027-01-01T00:00:00Z')), true);

  // Chargeable income = 5,000 -> 0% tax
  const b1 = calculateMyIncomeTax({ annualIncome: 14000 });
  assert.equal(b1.chargeableIncomeSen, 500000);
  assert.equal(b1.grossTaxSen, 0);
  assert.equal(b1.netTaxPayableSen, 0);

  // Chargeable income = 20,000 -> RM 150 gross, RM 400 rebate reduces net to RM 0
  const b2 = calculateMyIncomeTax({ annualIncome: 29000 });
  assert.equal(b2.chargeableIncomeSen, 2000000);
  assert.equal(b2.grossTaxSen, 15000);
  assert.equal(b2.appliedIndividualRebateSen, 15000);
  assert.equal(b2.netTaxPayableSen, 0);

  // Chargeable income = 35,000 (exact threshold) -> RM 600 gross - RM 400 rebate = RM 200 net
  const b3 = calculateMyIncomeTax({ annualIncome: 44000 });
  assert.equal(b3.chargeableIncomeSen, 3500000);
  assert.equal(b3.grossTaxSen, 60000);
  assert.equal(b3.eligibleIndividualRebate, true);
  assert.equal(b3.appliedIndividualRebateSen, 40000);
  assert.equal(b3.netTaxPayableSen, 20000);

  // Chargeable income = 35,001 (1 RM above threshold) -> RM 600.06 gross, NO RM 400 rebate, cliff warning
  const cliff = calculateMyIncomeTax({ annualIncome: 44001 });
  assert.equal(cliff.chargeableIncomeSen, 3500100);
  assert.equal(cliff.grossTaxSen, 60006);
  assert.equal(cliff.eligibleIndividualRebate, false);
  assert.equal(cliff.netTaxPayableSen, 60006);
  assert.equal(cliff.nearRebateCliff, true);
  assert.equal(cliff.excessOverRebateSen, 100);

  // Default sample: RM 72,000 - (9,000 + 7,000 + 2,500) = RM 53,500 chargeable
  // Tax: 0 + 150 + 450 + 900 + (3,500 * 11% = 385) = RM 1,885.00
  const sample = calculateMyIncomeTax({ annualIncome: 72000, epfLife: 7000, lifestyle: 2500 });
  assert.equal(sample.chargeableIncomeSen, 5350000);
  assert.equal(sample.grossTaxSen, 188500);
  assert.equal(sample.netTaxPayableSen, 188500);

  // Zero-drift sen conservation on fractional sen
  const frac = calculateMyIncomeTax({ annualIncome: 85123.45, epfLife: 99999, lifestyle: 9999, zakat: 500.55 });
  assert.equal(frac.reliefs.epfLifeSen, 700000);
  assert.equal(frac.reliefs.lifestyleSen, 250000);
  const sumBands = frac.bands.reduce((acc, row) => acc + row.taxSen, 0);
  assert.equal(sumBands, frac.grossTaxSen);
  assert.equal(frac.grossTaxSen - frac.appliedIndividualRebateSen - frac.appliedZakatRebateSen, frac.netTaxPayableSen);

  // Top bracket > 2,000,000 (30%)
  const high = calculateMyIncomeTax({ annualIncome: 2509000 });
  assert.equal(high.chargeableIncomeSen, 250000000);
  assert.equal(high.marginalRatePct, 30);
  // Cumulative up to 2M = 528,400 + 30% of 500,000 (150,000) = 678,400
  assert.equal(high.netTaxPayableSen, 67840000);
});

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('MY region marker, dual [en, ms] Beta locales and complete data-text labels', () => {
  const page = read('index.html');
  assert.match(page, /<html[^>]+data-region="MY"/);
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'ms']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field]?.trim(), lang + ' ' + field);
  }
  assert.equal(detectLanguage(['ms-MY']), 'ms');
  assert.equal(detectLanguage(['en-MY']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'ms-MY']), 'en');
  assert.equal(detectLanguage(['id-ID']), 'en');
  assert.equal(matchLanguage('ms-MY'), 'ms');
  // R127: #language must live inside dialog, never inside header
  const headerHtml = page.match(/<header\b[\s\S]*?<\/header>/)?.[0] || '';
  assert.doesNotMatch(headerHtml, /id="language"/);
  assert.match(page, /<dialog\b[\s\S]*?id="language"[\s\S]*?<\/dialog>/);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  // Tag-aware HTML attribute check (R136/R147): ignores JS comments, strings, variable names (src) & Blob a.href = url.
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+(?:&amp;|&)v=v\d{3,}(?:&amp;|&)lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const busy of [false,true]) {
    let checks = 0, reloads = 0;
    const hint = {dataset:{text:"browserUpdates"}};
    const elements = {update:{}, updateStatus:{dataset:{}}, language:{addEventListener(){}},
      trash:{disabled:!busy}, undo:{disabled:true}};
    const document = {documentElement:{lang:'en'}, visibilityState:'visible',
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : q==='dialog' ? {open:true} : null};
    const active = {postMessage(message,[port]) {
      assert.equal(message,'check-and-update');
      checks++;
      port.postMessage(10);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    runInNewContext(read('site.js'), {document, navigator, messages, RELEASE:'v009', count:busy ? 1 : 0,
      matchLanguage:() => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location:{protocol:'https:', search:'', reload:() => reloads++}});
    assert.equal(hint.dataset.text,'updates');
    assert.equal(hint.textContent,messages.en.updates);
    assert.equal(checks,0);
    await elements.update.onclick();
    assert.equal(checks,1);
    assert.equal(reloads,busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent,messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 required)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'my-income-tax');
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/my-income-tax/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/my-income-tax/');
    assert.equal(u.searchParams.get('t'),'my-income-tax');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///my-income-tax/index.html','http://localhost/my-income-tax/',
    'https://example.org/my-income-tax/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page,/src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker,/\.\/history\//);
  assert.doesNotMatch(read('offline.html'),/id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle','pastCurrent','pastHint','openPast','savePast','pastAll',
        'pastLoading','pastEmpty','pastUnavailable']) assert.ok(t[key]?.trim(),key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version,/^v\d{3,}$/);
  for (const {version,date,commit} of rows) {
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!blocked.includes(version),version+' is blocked');
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit,/^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number>0 && number<previous);
    previous = number;
    const file = version+'.html';
    files.push(file);
    const html = read('history/'+file);
    assert.ok(html.includes("const RELEASE = '"+version+"';"));
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:my-income-tax:"+version+":' + "),file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(),files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html,version,license),/Content-Security-Policy/);
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>fetch(url)</script></body>'),version,license));
  assert.throws(()=>fixedHTML(html,version,''));
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>localStorage.clear()</script></body>'),version,license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit single-source integration, oracle parity, P2-001 rejection & migration round-trip', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const descriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(descriptor.id, 'my-income-tax');
  assert.equal(LAW_META.region, descriptor.LAW_META.region);
  assert.equal(LAW_META.reviewDue, descriptor.LAW_META.reviewDue);

  // Every independent oracle case matches calc.js runtime adapter exactly
  for (const oc of oracleDoc.cases) {
    const res = calculateMyIncomeTax(oc.input, oc.evaluationDate ? { evaluationDate: oc.evaluationDate } : {});
    assert.equal(res.actionsAllowed, true, oc.id + ' should allow actions');
    for (const [field, want] of Object.entries(oc.expected)) {
      let got;
      if (field === 'marginalRateBp') got = String(Math.round(res.marginalRatePct * 100));
      else if (field.endsWith('Sen') && Object.hasOwn(res, field)) got = String(res[field]);
      else if (field.endsWith('Sen') && Object.hasOwn(res.reliefs, field)) got = String(res.reliefs[field]);
      else if (field.endsWith('Sen') && Object.hasOwn(res.inputSen, field)) got = String(res.inputSen[field]);
      else got = res[field];
      const normWant = typeof want === 'boolean' ? want : String(want);
      assert.equal(got, normWant, `${oc.id} field ${field}: got ${got}, expected ${normWant}`);
    }
  }

  // MY-INCOME-TAX-P2-001: Negative and malformed inputs MUST retract results (never silently clamp to 0)
  for (const bad of [
    { annualIncome: '-1234' },
    { annualIncome: '−1,234' },
    { annualIncome: '1,23' },
    { annualIncome: '1.234' },
    { annualIncome: 'abc' },
    { annualIncome: '100000001' },
    { annualIncome: '72000', epfLife: '-50' },
    { annualIncome: '72000', zakat: '-10' },
    { annualIncome: '72000', childrenCount: '11' },
    { annualIncome: '72000', childrenCount: '1.5' }
  ]) {
    const res = calculateMyIncomeTax(bad);
    assert.equal(res.actionsAllowed, false, 'Expected rejection for ' + JSON.stringify(bad));
    assert.equal(res.netTaxPayableSen, null, 'Expected retracted netTaxPayableSen for ' + JSON.stringify(bad));
    assert.equal(res.chargeableIncomeSen, null, 'Expected retracted chargeableIncomeSen for ' + JSON.stringify(bad));
  }

  // Empty string and zero remain valid, positive values recover cleanly
  const emptyRes = calculateMyIncomeTax({ annualIncome: '' });
  assert.equal(emptyRes.actionsAllowed, true);
  assert.equal(emptyRes.netTaxPayableSen, 0);
  const zeroRes = calculateMyIncomeTax({ annualIncome: '0' });
  assert.equal(zeroRes.actionsAllowed, true);
  assert.equal(zeroRes.netTaxPayableSen, 0);
  const recRes = calculateMyIncomeTax({ annualIncome: '72000', epfLife: '7000', lifestyle: '2500' });
  assert.equal(recRes.actionsAllowed, true);
  assert.equal(recRes.netTaxPayableSen, 188500);

  // Strict half-open ruleSet refuses silently applying 2025-2026 brackets to 2027-01-01
  const futureRes = calculateMyIncomeTax({ annualIncome: '72000' }, { evaluationDate: '2027-01-01' });
  assert.equal(futureRes.actionsAllowed, false);
  assert.equal(futureRes.status, 'notApplicable');

  // Legacy v1 -> v2 -> rollback v1 -> re-upgrade v2 lossless state round-trip
  const { transformLegacyStateToV2, validateV2State, projectV2ToV1State } = require('../calc.js');
  const v1 = {
    annualIncome: '72,000', epfLife: '7,000', lifestyle: '2,500', medical: '0',
    sspn: '0', sports: '0', eduMedIns: '0', parentsMed: '0', childcare: '0',
    childrenCount: '2', zakat: '100', spouseRelief: true
  };
  const v2 = transformLegacyStateToV2(v1);
  assert.equal(validateV2State(v2), true);
  const back = projectV2ToV1State(v2);
  assert.equal(back.lossless, true);
  assert.deepEqual(back.v1State, v1);
});
