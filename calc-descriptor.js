'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "my-income-tax",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MY",
    "jurisdiction": "MY-Federal",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "LHDN (Lembaga Hasil Dalam Negeri Malaysia)",
    "officialUrl": "https://www.hasil.gov.my/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Kuala_Lumpur",
    "sources": [
      "Income Tax Act 1967 — LHDN / HASiL Tax Rate of Resident Individual (YA 2025 & YA 2026: 0% to 30%)",
      "Income Tax Act 1967 Sec. 6A — LHDN / HASiL RM400 Individual Tax Rebate (Chargeable Income <= RM35,000)"
    ],
    "exclusions": [
      "Joint assessment, non-resident flat 30% rate, and specialized deductions not listed in the form"
    ],
    "assumptions": [
      "Malaysia resident individual assessment; integer sen (1 RM = 100 sen) arithmetic with HALF_UP rounding per tax bracket"
    ]
  },
  "ruleSets": [
    {
      "id": "my-lhdn-ya-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "my2025_2026"
    }
  ],
  "format": {
    "currency": "MYR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualIncome",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "72000",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "epfLife",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "7000",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "lifestyle",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "2500",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "medical",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "sspn",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "sports",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "eduMedIns",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "parentsMed",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "childcare",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "childrenCount",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "spouseRelief",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "zakat",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    }
  ],
  "presets": [
    {
      "id": "sample-72k",
      "kind": "synthetic",
      "values": {
        "annualIncome": "72000",
        "epfLife": "7000",
        "lifestyle": "2500",
        "medical": "0",
        "sspn": "0",
        "sports": "0",
        "eduMedIns": "0",
        "parentsMed": "0",
        "childcare": "0",
        "childrenCount": "0",
        "spouseRelief": false,
        "zakat": "0"
      }
    },
    {
      "id": "rebate-cliff-35000",
      "kind": "synthetic",
      "values": {
        "annualIncome": "44000",
        "epfLife": "0",
        "lifestyle": "0",
        "medical": "0",
        "sspn": "0",
        "sports": "0",
        "eduMedIns": "0",
        "parentsMed": "0",
        "childcare": "0",
        "childrenCount": "0",
        "spouseRelief": false,
        "zakat": "0"
      }
    }
  ],
  "params": {
    "my2025_2026": {
      "individualReliefSen": "900000",
      "epfLifeCapSen": "700000",
      "lifestyleCapSen": "250000",
      "medicalCapSen": "1000000",
      "sspnCapSen": "800000",
      "sportsCapSen": "100000",
      "eduMedInsCapSen": "400000",
      "parentsMedCapSen": "800000",
      "childcareCapSen": "300000",
      "spouseReliefSen": "400000",
      "childPerUnitSen": "200000",
      "rebateThresholdSen": "3500000",
      "individualRebateSen": "40000",
      "cliffWindowMaxSen": "3800000",
      "maxSen": "10000000000",
      "taxBrackets": [
        {
          "upTo": "5000",
          "rateNum": "0"
        },
        {
          "upTo": "20000",
          "rateNum": "100"
        },
        {
          "upTo": "35000",
          "rateNum": "300"
        },
        {
          "upTo": "50000",
          "rateNum": "600"
        },
        {
          "upTo": "70000",
          "rateNum": "1100"
        },
        {
          "upTo": "100000",
          "rateNum": "1900"
        },
        {
          "upTo": "400000",
          "rateNum": "2500"
        },
        {
          "upTo": "600000",
          "rateNum": "2600"
        },
        {
          "upTo": "2000000",
          "rateNum": "2800"
        },
        {
          "upTo": null,
          "rateNum": "3000"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "annualIncomeSen",
      "op": "round.clamp",
      "args": [
        "$in.annualIncome"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "errorField": "annualIncome"
    },
    {
      "id": "epfLifeSen",
      "op": "round.clamp",
      "args": [
        "$in.epfLife"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.epfLifeCapSen",
      "errorField": "epfLife"
    },
    {
      "id": "lifestyleSen",
      "op": "round.clamp",
      "args": [
        "$in.lifestyle"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.lifestyleCapSen",
      "errorField": "lifestyle"
    },
    {
      "id": "medicalSen",
      "op": "round.clamp",
      "args": [
        "$in.medical"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.medicalCapSen",
      "errorField": "medical"
    },
    {
      "id": "sspnSen",
      "op": "round.clamp",
      "args": [
        "$in.sspn"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.sspnCapSen",
      "errorField": "sspn"
    },
    {
      "id": "sportsSen",
      "op": "round.clamp",
      "args": [
        "$in.sports"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.sportsCapSen",
      "errorField": "sports"
    },
    {
      "id": "eduMedInsSen",
      "op": "round.clamp",
      "args": [
        "$in.eduMedIns"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.eduMedInsCapSen",
      "errorField": "eduMedIns"
    },
    {
      "id": "parentsMedSen",
      "op": "round.clamp",
      "args": [
        "$in.parentsMed"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.parentsMedCapSen",
      "errorField": "parentsMed"
    },
    {
      "id": "childcareSen",
      "op": "round.clamp",
      "args": [
        "$in.childcare"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "clampMax": "$p.childcareCapSen",
      "errorField": "childcare"
    },
    {
      "id": "checkedChildrenCount",
      "op": "round.clamp",
      "args": [
        "$in.childrenCount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "10"
      },
      "errorField": "childrenCount"
    },
    {
      "id": "childrenSen",
      "op": "math.mul",
      "args": [
        "$n.checkedChildrenCount",
        "$p.childPerUnitSen"
      ]
    },
    {
      "id": "spouseSen",
      "op": "logic.if",
      "args": [
        "$in.spouseRelief",
        "$p.spouseReliefSen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "zakatSen",
      "op": "round.clamp",
      "args": [
        "$in.zakat"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSen",
      "errorField": "zakat"
    },
    {
      "id": "individualSen",
      "op": "const",
      "value": "$p.individualReliefSen"
    },
    {
      "id": "sumReliefA",
      "op": "agg.sum",
      "args": [
        "$n.individualSen",
        "$n.epfLifeSen",
        "$n.lifestyleSen",
        "$n.medicalSen"
      ]
    },
    {
      "id": "sumReliefB",
      "op": "agg.sum",
      "args": [
        "$n.sspnSen",
        "$n.sportsSen",
        "$n.eduMedInsSen",
        "$n.parentsMedSen"
      ]
    },
    {
      "id": "sumReliefC",
      "op": "agg.sum",
      "args": [
        "$n.spouseSen",
        "$n.childrenSen",
        "$n.childcareSen"
      ]
    },
    {
      "id": "claimedReliefsSen",
      "op": "agg.sum",
      "args": [
        "$n.sumReliefA",
        "$n.sumReliefB",
        "$n.sumReliefC"
      ]
    },
    {
      "id": "effectiveReliefsSen",
      "op": "math.min",
      "args": [
        "$n.annualIncomeSen",
        "$n.claimedReliefsSen"
      ]
    },
    {
      "id": "rawChargeableSen",
      "op": "math.sub",
      "args": [
        "$n.annualIncomeSen",
        "$n.claimedReliefsSen"
      ]
    },
    {
      "id": "chargeableIncomeSen",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawChargeableSen"
      ]
    },
    {
      "id": "taxBands",
      "op": "tier.progressive",
      "args": [
        "$n.chargeableIncomeSen",
        "$p.taxBrackets"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "eligibleIndividualRebate",
      "op": "logic.lte",
      "args": [
        "$n.chargeableIncomeSen",
        "$p.rebateThresholdSen"
      ]
    },
    {
      "id": "rawIndividualRebateSen",
      "op": "logic.if",
      "args": [
        "$n.eligibleIndividualRebate",
        "$p.individualRebateSen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "appliedIndividualRebateSen",
      "op": "math.min",
      "args": [
        "$n.taxBands",
        "$n.rawIndividualRebateSen"
      ]
    },
    {
      "id": "remainingAfterIndividualSen",
      "op": "math.sub",
      "args": [
        "$n.taxBands",
        "$n.appliedIndividualRebateSen"
      ]
    },
    {
      "id": "appliedZakatRebateSen",
      "op": "math.min",
      "args": [
        "$n.remainingAfterIndividualSen",
        "$n.zakatSen"
      ]
    },
    {
      "id": "totalRebateAppliedSen",
      "op": "math.add",
      "args": [
        "$n.appliedIndividualRebateSen",
        "$n.appliedZakatRebateSen"
      ]
    },
    {
      "id": "netTaxPayableSen",
      "op": "math.sub",
      "args": [
        "$n.taxBands",
        "$n.totalRebateAppliedSen"
      ]
    },
    {
      "id": "monthlyTaxSen",
      "op": "math.divRound",
      "args": [
        "$n.netTaxPayableSen",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAfterTaxIncomeSen",
      "op": "math.sub",
      "args": [
        "$n.annualIncomeSen",
        "$n.netTaxPayableSen"
      ]
    },
    {
      "id": "afterTaxIncomeSen",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAfterTaxIncomeSen"
      ]
    },
    {
      "id": "hasPositiveIncome",
      "op": "logic.gt",
      "args": [
        "$n.annualIncomeSen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeIncomeDenom",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveIncome",
        "$n.annualIncomeSen",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffectiveRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.netTaxPayableSen",
        {
          "int": "10000"
        },
        "$n.safeIncomeDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveIncome",
        "$n.rawEffectiveRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "aboveRebateThreshold",
      "op": "logic.gt",
      "args": [
        "$n.chargeableIncomeSen",
        "$p.rebateThresholdSen"
      ]
    },
    {
      "id": "withinCliffWindow",
      "op": "logic.lte",
      "args": [
        "$n.chargeableIncomeSen",
        "$p.cliffWindowMaxSen"
      ]
    },
    {
      "id": "nearRebateCliff",
      "op": "logic.and",
      "args": [
        "$n.aboveRebateThreshold",
        "$n.withinCliffWindow"
      ]
    },
    {
      "id": "rawExcessOverRebateSen",
      "op": "math.sub",
      "args": [
        "$n.chargeableIncomeSen",
        "$p.rebateThresholdSen"
      ]
    },
    {
      "id": "excessOverRebateSen",
      "op": "logic.if",
      "args": [
        "$n.nearRebateCliff",
        "$n.rawExcessOverRebateSen",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "annualIncomeSen",
      "ref": "$n.annualIncomeSen",
      "type": "money"
    },
    {
      "id": "epfLifeSen",
      "ref": "$n.epfLifeSen",
      "type": "money"
    },
    {
      "id": "lifestyleSen",
      "ref": "$n.lifestyleSen",
      "type": "money"
    },
    {
      "id": "medicalSen",
      "ref": "$n.medicalSen",
      "type": "money"
    },
    {
      "id": "sspnSen",
      "ref": "$n.sspnSen",
      "type": "money"
    },
    {
      "id": "sportsSen",
      "ref": "$n.sportsSen",
      "type": "money"
    },
    {
      "id": "eduMedInsSen",
      "ref": "$n.eduMedInsSen",
      "type": "money"
    },
    {
      "id": "parentsMedSen",
      "ref": "$n.parentsMedSen",
      "type": "money"
    },
    {
      "id": "spouseSen",
      "ref": "$n.spouseSen",
      "type": "money"
    },
    {
      "id": "childrenSen",
      "ref": "$n.childrenSen",
      "type": "money"
    },
    {
      "id": "childcareSen",
      "ref": "$n.childcareSen",
      "type": "money"
    },
    {
      "id": "zakatSen",
      "ref": "$n.zakatSen",
      "type": "money"
    },
    {
      "id": "claimedReliefsSen",
      "ref": "$n.claimedReliefsSen",
      "type": "money"
    },
    {
      "id": "effectiveReliefsSen",
      "ref": "$n.effectiveReliefsSen",
      "type": "money"
    },
    {
      "id": "chargeableIncomeSen",
      "ref": "$n.chargeableIncomeSen",
      "type": "money"
    },
    {
      "id": "grossTaxSen",
      "ref": "$n.taxBands",
      "type": "money"
    },
    {
      "id": "marginalRateBp",
      "ref": "$n.taxBands.marginalRateNum",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "eligibleIndividualRebate",
      "ref": "$n.eligibleIndividualRebate",
      "type": "boolean"
    },
    {
      "id": "rawIndividualRebateSen",
      "ref": "$n.rawIndividualRebateSen",
      "type": "money"
    },
    {
      "id": "appliedIndividualRebateSen",
      "ref": "$n.appliedIndividualRebateSen",
      "type": "money"
    },
    {
      "id": "appliedZakatRebateSen",
      "ref": "$n.appliedZakatRebateSen",
      "type": "money"
    },
    {
      "id": "totalRebateAppliedSen",
      "ref": "$n.totalRebateAppliedSen",
      "type": "money"
    },
    {
      "id": "netTaxPayableSen",
      "ref": "$n.netTaxPayableSen",
      "type": "money"
    },
    {
      "id": "monthlyTaxSen",
      "ref": "$n.monthlyTaxSen",
      "type": "money"
    },
    {
      "id": "afterTaxIncomeSen",
      "ref": "$n.afterTaxIncomeSen",
      "type": "money"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "nearRebateCliff",
      "ref": "$n.nearRebateCliff",
      "type": "boolean"
    },
    {
      "id": "excessOverRebateSen",
      "ref": "$n.excessOverRebateSen",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netTaxPayableSen",
          "monthlyTaxSen",
          "effectiveRateBps",
          "afterTaxIncomeSen"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "MY-LHDN-RM35K-REBATE-EXACT",
      "MY-LHDN-RM35001-CLIFF",
      "MY-LHDN-RM20K-REBATE-FLOORED",
      "MY-LHDN-RM70K-BOUNDARY",
      "MY-LHDN-RM100K-BOUNDARY",
      "MY-LHDN-DEFAULT-SAMPLE-72K",
      "MY-LHDN-RELIEF-CAPS-AND-ZAKAT",
      "MY-LHDN-TOP-BRACKET-30PCT-2M5"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
