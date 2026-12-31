# my-income-tax 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `my-income-tax` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，壓縮後 ≤ 150 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為馬來西亞稅務居民打造零上傳、100% 離線即時試算的 LHDN 個人所得稅工具，清楚拆解 10 級漸進稅階、主要個人減免上限與 RM 400 回扣門檻，免除廣告與填資料焦慮。

### 🏛️ 不可動憲法原則
- **(A) 類硬法規地區限定（`MY`）**：法規年度與主管機關必須明確寫入 `LAW_META`，跨過 `reviewDue` 顯示低調黃條但維持開放試算。
- **整數最小貨幣單位精算**：所有金額一律轉整數 `sen`（`1 RM = 100 sen`），稅率以整數基點運算，確保各級距加總零尾差守恆。
- **極簡與隱私底線**：個人敏感稅務數字只留本機；`#language` 與 `#share` 收進「？」頂端，`#moreApps` 只放「？」底部，主頁零帳號、零追蹤、零廣告。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」——新 App 出廠前必先內部完成硬防線全綠與獨立評審團 2.1 雙端截圖打分達 ≥ 90 分閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜**雙語 Beta 豁免與轉正要求**｜Beta 期先採馬來文 `ms` + 英文 `en` 以聚焦核心體驗並節省 Token，但公開清單 18 語名稱與簡介已備齊；未來若要摘除 `Beta` 轉正式版，必須補齊全 18 語系 UI（以服務旅居馬來西亞的外籍人士）。
- `2026-12-27`｜**EPF 與人壽保險合併上限口徑**｜預設採用一般私營企業受僱者最常見之「EPF ≤ RM 4,000 + Life/Takaful ≤ RM 3,000 = 合計上限 RM 7,000」簡潔單欄設計，提示註明子上限拆法；公務員退休金方案或其他特殊減免（如 EV 充電、首次購屋房貸利息）目前未單獨展開以守住 80/20 主頁克制。
- `2026-12-27`｜**跨頁直印與 R105 隔離**｜手機分頁採 `.panel.is-active` 切換而不依賴 `[hidden]`；`@media screen` 限縮 `[hidden] { display: none !important; }` 後，`@media print` 必須顯式保留 `.fatal-banner[hidden], .review-banner[hidden], .flow-row[hidden]` 等隱藏防護，才能兼顧 R161 不隱藏面板與不誤印隱藏警告條。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜**開箱預設 RM 72,000 中產情境 + RM 35k 回扣懸崖提醒**｜預設帶入年薪 RM 72,000、EPF/Life RM 7,000、Lifestyle RM 2,500 讓首屏直接展現價值；當應課稅所得落於 `RM 35,001–38,000` 區間時主動提示只要補足些許減免即可觸發 RM 400 回扣。
- `2026-12-27`｜**`offline.html` 外連與重載防護**｜幫助頁來源僅寫純文字 `hasil.gov.my` 不加 `<a>`，`fatalRecoverBtn` 改為就地重置狀態而不呼叫 `location.reload()`，避免觸發 `verify.mjs` 單檔離線安全攔截。
- `2027-01-01`｜**A 軌 `calculator-kit` 同位取代與 `MY-INCOME-TAX-P2-001` 根治**｜改以編譯後 `calc-kit.js` + `calc-descriptor.js`（BigInt `sen`、`HALF_UP`）為單一真實來源，`calc.js` 轉為薄相容層並保留原鍵 `my-income-tax.state`／`my-income-tax.language` 零損遷移；移除先前的 capture-phase DOM 補丁，改由引擎嚴格拒絕負數／非法字元並透過雙語錯誤橫幅與 `—` 明確撤回輸出（不隱藏右欄）。

### 踩坑與解法
- `2026-12-27`｜**手機 390px 稅階表格最右欄截斷**｜`th, td` 設 `white-space: nowrap` 導致 `Tax (RM)` 在窄屏溢出；於 `@media (max-width: 520px)` 調整表格字級至 `0.72rem`、縮小內距並允許表頭換行即可四欄完整免橫滑。
- `2027-01-01`｜**R202 `css-print-hidden-guard` 靜態告警**｜若只將 `[hidden] { display: none !important; }` 寫在 `@media screen`，`stability-lint --strict` 會警告列印風險；於 `@media print` 開頭顯式補回 `[hidden] { display: none !important; }` 即可同時通過 R161 與 R202（`.panel` 改採 `.is-active` 切換，不受影響）。
- `2027-01-01`｜**`engine.mjs` `required: false` + 負數傳遞與 `ms` 手機分頁寬度**｜`emptyValue: "0"` 搭配 `required: false` 可讓清空輸入欄滑順當 `0`，但負數仍會經 DAG 節點傳遞錯誤並令 `actionsAllowed = false`；另將馬來文手機分頁標籤精簡為 `Pendapatan` / `Ringkasan`，消除 390px 貼邊壓框。

### 🚫 故意不做／已否決方案
- 暫不加入個人姓名／IC 號碼欄位與聯名報稅（Joint Assessment）複雜雙人拆算，避免破壞個人快速試算流暢度與隱私極簡原則。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
