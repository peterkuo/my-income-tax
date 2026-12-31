# my-income-tax 接手紀錄

## 專案定位與目前狀態（2026-12-27）

- **專案名稱**：MY LHDN Income Tax Calc（中文：馬來西亞 LHDN 個人所得稅）
- **地區分類**：**(A) 類硬法規地區限定**，`data-region="MY"`（Malaysia）
- **現行版本**：`v001 · Beta`（`version.js` = `v001`，`offline.html` 已同步建置）
- **語系規格**：Beta 期雙語 `[en, ms]`（English 與 Bahasa Melayu），首選不支援自動回退 `en`；`<select id="language">` 依 R127 收折於「？」彈窗頂端，摘 `Beta` 轉正式版前須補齊全 18 語系 UI。
- **發布狀態**：**已完成本機乾淨提交（`main`），待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`（R181）。**

## 驗收與評審紀錄

- **硬防線**：
  - `node tools/prepare-preview.mjs`：編版 `v001` 並重建 `offline.html`
  - `node --test tools/verify.mjs`：20/20 項全數通過（含 `LAW_META`、LHDN YA 2025–2026 漸進稅階／RM 400 回扣／零尾差測試、雙語回退、18 語 `directory-names.json`、離線白名單、SW 快取隔離）
  - `node ../webapp-kit/tools/stability-lint.mjs . --strict`：0 error / 0 warn
  - `node ../webapp-kit/tools/stability-smoke.mjs .`：8/8 關全綠
- **評審團 2.1（獨立唯讀雙端截圖實測）**：
  - **最終分數**：**94 / 100**（全合規燈號 🟢、0 P0、0 P1）
  - 桌機 `1280×800`：`shRatio = 1.25`，`headerHeight = 44px`，左右雙欄一屏收盡
  - 手機 `390×844`：輸入分頁 `shRatio = 1.14`、結果分頁 `shRatio = 1.29`，`headerHeight = 44px`，漸進稅階表無水平溢位與裁切
  - 第 2 輪後順手完成 3 項 P2 打磨（精簡 `ms` 標題為 `Cukai LHDN (MY)`、優化 `resetDone` 文案、桌機 `.results-panel` sticky 吸頂與 `@media screen` R161 防護），並重跑全套硬防線驗證全綠。

## 18 語系公開清單一句話自然簡介草稿（R040）

- `en`: Calculate Malaysia LHDN resident income tax (0%–30%), RM400 rebate, and major reliefs locally offline.
- `zh-TW`: 本機離線試算馬來西亞 LHDN 居民個人所得稅（0%–30% 稅階）、RM400 回扣與各項主要減免。
- `zh-CN`: 本地离线试算马来西亚 LHDN 居民个人所得税（0%–30% 税阶）、RM400 回扣及主要减免项。
- `ja`: マレーシア LHDN 居住者個人所得税（0%–30%）、RM400 還付、主要控除をオフラインで試算。
- `ko`: 말레이시아 LHDN 거주자 소득세(0%–30%), RM400 세액공제 및 주요 공제 항목을 오프라인 계산합니다.
- `es`: Calcula offline el impuesto sobre la renta en Malasia (LHDN, 0%–30%), rebaja de RM400 y deducciones.
- `pt`: Calcule offline o imposto de renda residente na Malásia (LHDN, 0%–30%), abatimento de RM400 e deduções.
- `fr`: Calculez hors ligne l’impôt malaisien LHDN (0%–30%), remise RM400 et principaux abattements fiscaux.
- `de`: Malaysische LHDN-Einkommensteuer (0%–30%), RM400-Rabatt und wichtige Freibeträge lokal offline berechnen.
- `it`: Calcola offline l’imposta sul reddito LHDN in Malesia (0%–30%), sconto RM400 e principali detrazioni.
- `ru`: Офлайн-расчёт подоходного налога резидента Малайзии LHDN (0%–30%), вычета RM400 и основных льгот.
- `tr`: Malezya LHDN yerleşik gelir vergisini (%0–%30), RM400 indirimi ve temel muafiyetleri çevrimdışı hesaplayın.
- `ar`: احسب ضريبة الدخل في ماليزيا LHDN (0%–30%) وخصم RM400 والإعفاءات الرئيسية محليًا دون إنترنت.
- `hi`: मलेशिया LHDN निवासी आयकर (0%–30%), RM400 छूट और प्रमुख कर कटौतियों की ऑफलाइन गणना करें।
- `bn`: মালয়েশিয়া LHDN আবাসিক আয়কর (০%–৩০%), RM400 রিবেট এবং প্রধান কর ছাড় অফলাইনে হিসাব করুন।
- `id`: Hitung pajak penghasilan penduduk Malaysia LHDN (0%–30%), rabat RM400, dan pelepasan utama secara luring.
- `vi`: Tính ngoại tuyến thuế TNCN cư trú Malaysia LHDN (0%–30%), giảm trừ RM400 và các khoản khấu trừ chính.
- `th`: คำนวณภาษีเงินได้บุคคลธรรมดามาเลเซีย LHDN (0%–30%) ส่วนลด RM400 และค่าลดหย่อนหลักแบบออฟไลน์

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T12:47:29.478Z
- **GitHub 儲存庫**：https://github.com/peterkuo/my-income-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/my-income-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs my-income-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 A 軌 `calculator-kit` 同位取代與 P2-001 根治（2027-01-01）

- **版本**：`v002 · Beta`（`version.js` = `v002`，`index.html` feedback `?v=v002`，`offline.html` 已同步重建）
- **核心架構**：改以單一來源 `calculator-kit`（`calc-kit.js` + `calc-descriptor.js` + `tools/calculator-kit/descriptor.json` + `tools/oracles/index.json`）驅動，`calc.js` 轉為薄相容轉接層並保留全部既有導出 API、`LAW_META` 與 `isReviewOverdue()`；`sw.js` 已納入 `./calc-kit.js` 與 `./calc-descriptor.js` 預快取。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：`LAW_META`（`MY`、`2025-2026`、`reviewDue: 2027-01-01`）與逾期黃條提示、10 級漸進稅率（0%–30%）、自動個人減免 RM 9,000、10 項主要／選用減免上限自動夾制與提示、Sec. 6A RM 400 回扣與 RM 35,001–38,000 懸崖提醒、Zakat 直接回扣、雙語 Beta `[en, ms]`、快速情境鍵、`#copySummary`／A4 `#printBtn`／`#loadSampleBtn`／`#resetBtn`／`#clearIncome` Undo、`localStorage` 原鍵 `my-income-tax.language`／`my-income-tax.state`、`manifest.webmanifest`（`scope: "./"`）。
  - `corrected`：**`MY-INCOME-TAX-P2-001`**——所有數值欄位由 `parseStrictInputNumber` 嚴格解析，負數（含 ASCII `-` 與 Unicode `−`）、錯誤千分位、超 2 位小數、超上限（RM 100M）或無效 `childrenCount` 明確撤回輸出為 `—`、顯示雙語錯誤提示並停用 `#copySummary`／`#printBtn`（不再靜默歸零、不再隱藏右欄）；`0` 與清空 `""` 正常可用、正值立即恢復。
  - `improved`：加深 `.chip-btn.is-active` 選中框對比度、補齊 `.status-badge.is-error` 錯誤紅底、精簡 `ms` 手機分頁標籤避免貼邊、於 `@media print` 頂端補 `[hidden] { display: none !important; }`（R202）。
- **驗收紀錄**：
  - `node tools/check-law-spec.mjs my-income-tax --require-r0-verified`：`ok: true`（`R0-VERIFIED`）
  - `node tools/differential-check.mjs`：1,200 組三方對拍全綠（`dualMatched: 1062`、`legacyBugsFixed: 138`、`unresolved: 0`、`oracleVerified: 11`、`propertyChecks: 5310`、`mutationsCaught: 5`、`migrationRollbackDrill: "passed"`）
  - `node --test tools/verify.mjs`：21/21 全數通過（保留既有 20 項＋新增 `calculator-kit` 契約／Oracle／P2-001／跨年 `ruleSets`／遷移回退測試）
  - `node tools/verify-calc-app.mjs my-income-tax --require-law-spec --smoke`：`ok: true`（11 Oracle、7 R230 probes、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - 雙端 Chrome CDP 實測與截圖自評（評審團 2.1 視角）：**95 / 100**（0 P0 / 0 P1）；桌機 `1280×800`（`headerH: 44px`, `shRatio: 1.09`）、手機 `390×844`（`headerH: 44px`, 零水平溢位、全部可見按鈕 ≥ 44px、稅階表 328/328 無截斷）、`file://offline.html` 與 `@media print` 隱藏防護全綠。
