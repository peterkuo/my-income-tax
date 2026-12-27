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
