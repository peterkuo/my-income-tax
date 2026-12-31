# LAW-SPEC: Malaysia Resident Individual Income Tax (`my-income-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `my-income-tax`
- **Jurisdiction**: Malaysia (MY)
- **Statute / Scheme**: Income Tax Act 1967 — LHDN Resident Individual Progressive Tax Rates (YA 2025 / YA 2026: 0% to 30%), RM9,000 Personal Relief, & Sec. 6A RM400 Tax Rebate (Chargeable Income ≤ RM35,000)
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: MYR (RM); tax rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Inland Revenue Board of Malaysia (LHDN / HASiL) | Tax Rate of Resident Individual (YA 2025 & YA 2026 Progressive Brackets 0%–30%) | https://www.hasil.gov.my/en/individual/individual-life-cycle/how-to-declare-income/tax-rate/ |
| S2 | Inland Revenue Board of Malaysia (LHDN / HASiL) | Tax Rebates (Sec. 6A RM400 Individual & Spouse Rebate for Chargeable Income ≤ RM35,000) | https://www.hasil.gov.my/en/individual/individual-life-cycle/how-to-declare-income/tax-rebates/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `chargeableIncomeMyr` | number | `>= 0` | `50000` | Annual chargeable income (`totalIncome - totalReliefs`; baseline individual relief = `RM9,000`). |

### 3.2 Core Statutory Constants (YA 2025 / YA 2026 Resident)
1. **Progressive Brackets** (S1):
   - `0–5,000`: `0%` (cum `0`); `5,001–20,000`: `1%` (cum `150`); `20,001–35,000`: `3%` (cum `600`); `35,001–50,000`: `6%` (cum `1,500`); `50,001–70,000`: `11%` (cum `3,700`); `70,001–100,000`: `19%` (cum `9,400`); `100,001–400,000`: `25%` (cum `84,400`); `400,001–600,000`: `26%` (cum `136,400`); `600,001–2,000,000`: `28%` (cum `528,400`); `> 2,000,000`: **`30%`**.
2. **Sec. 6A RM400 Individual Tax Rebate Cliff** (S2):
   - If `chargeableIncomeMyr <= RM35,000`, subtract **`RM400`** directly from calculated tax (floored at `RM0`).
   - If `chargeableIncomeMyr > RM35,000`, rebate = **`RM0`** (hard cliff at RM35,000!).

### 3.3 Exact Calculation Algorithm
```text
grossTax = progressiveMalaysiaTax(chargeableIncomeMyr)
rebate = (chargeableIncomeMyr <= 35000) ? 400 : 0
netTaxMyr = round2(max(0, grossTax - rebate))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (RM35,000 exact -> gross RM600 minus RM400 rebate = RM200)**: `chargeableIncomeMyr=35000, grossTax=600, rebate=400, netTaxMyr=200` (S2).
2. **Case 2 (Cliff — RM35,001 -> RM0 rebate -> RM600.06)**: `chargeableIncomeMyr=35001, grossTax=600.06, rebate=0, netTaxMyr=600.06` (S2).
3. **Case 3 (RM20,000 -> gross RM150 minus RM400 rebate -> floored RM0)**: `chargeableIncomeMyr=20000, grossTax=150, rebate=400, netTaxMyr=0` (S1).
4. **Case 4 (RM70,000 -> exact bracket boundary RM3,700)**: `chargeableIncomeMyr=70000, grossTax=3700, rebate=0, netTaxMyr=3700` (S1).
5. **Case 5 (RM100,000 -> exact bracket boundary RM9,400)**: `chargeableIncomeMyr=100000, grossTax=9400, rebate=0, netTaxMyr=9400` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Malaysia LHDN YA 2025/2026 resident progressive tax brackets (0%–30%) and Sec. 6A RM400 rebate cliff at RM35,000 across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B7 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched YA 2025-2026 brackets (0%–30%), RM9,000 personal relief, Sec. 6A RM400 cliff at RM35,000, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
