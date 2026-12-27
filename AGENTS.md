# my-income-tax 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有需求

- **地區分類**：**(A) 類硬法規地區限定**（`data-region="MY"`，Malaysia）。僅適用馬來西亞居民個人所得稅（LHDN Resident Individual Income Tax，YA 2025–2026 漸進稅率 0%–30%、RM 400 回扣門檻 ≤ RM 35,000、主要個人減免上限）。
- **語系規格（R127 / R130）**：Beta 期支援雙語 **`[en, ms]`**（English 與 Bahasa Melayu），首選不支援自動回退 `en`；`<select id="language">` 強制收折於「？」彈窗頂端，不置於 `<header>`，維持手機頂列單行 `≤ 56px`。摘 `Beta` 轉正式版前須補齊全 18 語系 UI。`tools/directory-names.json` 須含全 18 語系名稱並註明適用地區。
- **法規元資料（R130 / R196）**：`calc.js` 導出標準 `LAW_META`（含 `region: 'MY'`、`taxYear: '2025-2026'`、`effectiveFrom`、`reviewDue`、`authority`、`officialUrl`）並實作 `isReviewOverdue()`；超過 `reviewDue` 顯示低調黃色警示條提醒以最新官方公告為準，仍保持開放試算。
- **精算口徑**：所有金額以整數 **sen（1 RM = 100 sen）**運算並以基點計算各級距稅額，確保零尾差守恆；例外減免與 Zakat 回扣預設收折於 `<details id="optionalReliefs">`；免責三要素並陳於結果區與「？」內。
- **雙導流（R110 / R053）**：`#moreApps` 置於「？」彈窗底部；本 App 屬個人敏感稅務試算，`#share` 收進「？」頂端，主區提供純文字 `#copySummary` 與 A4 `#printBtn`。
- **測試與驗收**：修改後依序執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict`、`node ../webapp-kit/tools/stability-smoke.mjs .`。
