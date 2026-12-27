# MY LHDN Income Tax Calc

An offline-first Malaysia Resident Individual Income Tax calculator (**YA 2025–2026**, `data-region="MY"`), built for instant, private calculations on phones, tablets, and desktops.

## Features

- **Progressive Resident Brackets (0%–30%)**: Full 10-band LHDN calculation in integer *sen* for zero rounding drift.
- **RM 400 Individual Rebate & Cliff Alert**: Automatically applies the RM 400 tax rebate when chargeable income is ≤ RM 35,000, and alerts you when you are just above the threshold.
- **Major Tax Reliefs**: Automatic RM 9,000 individual relief plus EPF & Life Insurance/Takaful (RM 7,000), Lifestyle (RM 2,500), Medical (RM 10,000), SSPN (RM 8,000), and collapsible optional reliefs (Sports, Education/Medical Insurance, Parents Medical, Spouse, Children, Childcare, and Zakat/Fitrah).
- **Bilingual Beta (`en` / `ms`)**: Supports English and Bahasa Melayu; unsupported browser languages fall back to English.
- **100% Local & Print-Ready**: Zero tracking of personal figures, zero uploads, one-click A4 print sheet, and standalone `offline.html` export.

## Disclaimer

For local estimation only — not formal tax, accounting, or legal advice. Based on LHDN Malaysia Resident Individual Rates (YA 2025–2026, `hasil.gov.my`).

## Development

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
