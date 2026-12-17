/* Northwind Ledger — sample data.
 *
 * This is the only file to edit to change the sample ledger. Amounts are
 * integer cents, dates are ISO calendar dates, and every figure on the page
 * (balance, chart totals, match rate, cleared value, runway, exception age)
 * is derived from these records. There is no backend: decisions stay in this
 * browser only. Fictional company. Sample data as of 3 Nov 2026 09:41.
 */

export const DATA = {
  meta: {
    name: "Northwind Ledger",
    company: "Northwind Ltd",
    asOf: "2026-11-03T09:41:00",
    asOfLabel: "3 Nov 2026 09:41",
    asOfDateLabel: "3 Nov 2026",
    closeDate: "2026-11-06",
    closeLabel: "Friday 6 November 2026",
    closeShort: "Fri 6 Nov 2026",
    // Close totals: 1,204 matched + 3 needs review = 1,207 payments.
    totalPayments: 1207,
    // Closing balance = sum of the nine weekly nets (W1–W9).
    // Prior month 252,760.00 + 31,342.00 = 284,102.00 (+12.4%).
    balance: 28410200,
    priorBalance: 25276000,
    balanceChange: 3134200,
    balanceChangePercent: 12.4,
    // Runway = floor(balance / average daily outflow). 7,476.10 × 38 = 284,091.80.
    dailyOutflow: 747610,
    // Value of all 1,207 payments in the close. Cleared value is this minus
    // the value of payments still in review, so cleared + held = close value.
    closeValue: 186142000,
  },

  payments: [
    {
      id: "inv-2041",
      account: "Northwind Ltd",
      reference: "INV-2041",
      date: "2026-11-03",
      amount: 4820000,
      expected: 4820000,
      initialStatus: "matched",
      reason: "",
      remittance: "Remittance advice: INV-2041 · Northwind Ltd · $48,200.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2041 and amount $48,200.00 agree." }
      ],
    },
    {
      id: "inv-2038",
      account: "Hopwood & Co",
      reference: "INV-2038",
      date: "2026-11-02",
      amount: 1294000,
      expected: 1294000,
      initialStatus: "matched",
      reason: "",
      remittance: "Remittance advice: INV-2038 · Hopwood & Co · $12,940.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2038 and amount $12,940.00 agree." }
      ],
    },
    {
      id: "inv-2036",
      account: "Ridgeway Studio",
      reference: "INV-2036",
      date: "2026-11-01",
      amount: 341000,
      expected: 339800,
      initialStatus: "review",
      exceptionKind: "difference",
      reason: "Amount differs by $12.00",
      remittance:
        "Remittance advice: INV-2036 · invoice total $3,398.00; payment received $3,410.00. Overpaid by $12.00.",
      note: "The invoice total is $3,398.00; the payment received is $3,410.00.",
      check: [
        { label: "Invoice INV-2036", value: 339800 },
        { label: "Payment received", value: 341000 },
        { label: "Difference", value: 1200, signed: true },
      ],
      actions: [
        { id: "accept-difference", label: "Accept difference", primary: true },
        { id: "request-invoice", label: "Request corrected invoice" },
        { id: "escalate", label: "Escalate" },
      ],
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Flagged for review", detail: "Payment $3,410.00 is $12.00 more than the invoice total $3,398.00." }
      ],
    },
    {
      id: "inv-2034",
      account: "Carrow Studio",
      reference: "INV-2034",
      date: "2026-10-31",
      amount: 86000,
      expected: 86000,
      initialStatus: "matched",
      reason: "",
      remittance: "Remittance advice: INV-2034 · Carrow Studio · $860.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2034 and amount $860.00 agree." }
      ],
    },
    {
      id: "inv-2031",
      account: "Bell & Sons",
      reference: "INV-2031",
      date: "2026-10-30",
      amount: 722550,
      expected: null,
      initialStatus: "review",
      exceptionKind: "reference",
      reason: "No matching reference",
      remittance:
        "Remittance advice: payer “Bell” · amount $7,225.50 · no invoice number provided.",
      note: "The remittance advice says “Bell” but carries no invoice number.",
      check: [
        { label: "Payment received", value: 722550 },
        { label: "Reference on advice", value: "None" },
        { label: "Open Bell & Sons invoices", value: "3" },
      ],
      referenceOptions: [
        { value: "INV-2031", label: "INV-2031 — Bell & Sons — $7,225.50" },
        { value: "INV-2030", label: "INV-2030 — Bell & Sons — $6,890.00" },
        { value: "INV-2028", label: "INV-2028 — Bell & Sons — $4,102.50" },
      ],
      actions: [
        { id: "manual-match", label: "Match manually", primary: true },
        { id: "request-reference", label: "Request reference" },
      ],
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Flagged for review", detail: "Payer name matches Bell & Sons; remittance advice has no invoice number." }
      ],
    },
    {
      id: "inv-2029",
      account: "Orchard Lane",
      reference: "INV-2029",
      date: "2026-10-29",
      amount: 198000,
      expected: 198000,
      initialStatus: "matched",
      reason: "",
      remittance: "Remittance advice: INV-2029 · Orchard Lane · $1,980.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2029 and amount $1,980.00 agree." }
      ],
    },
    {
      id: "inv-2026",
      account: "Pennant Group",
      reference: "INV-2026",
      date: "2026-10-28",
      amount: 2240000,
      expected: 2240000,
      initialStatus: "review",
      exceptionKind: "duplicate",
      duplicateOf: "inv-2024",
      reason: "Duplicate suspected — INV-2024",
      remittance:
        "Remittance advice: INV-2026 · $22,400.00. INV-2024 was paid to Alder & Finch on 27 Oct for the same amount.",
      note: "INV-2024 for the same amount was paid to Alder & Finch on 27 Oct.",
      check: [
        { label: "This payment · INV-2026", value: 2240000 },
        { label: "Earlier payment · INV-2024", value: 2240000 },
        { label: "Same amount", value: "$22,400.00" },
      ],
      actions: [
        { id: "mark-duplicate", label: "Mark duplicate", primary: true },
        { id: "keep-both", label: "Keep both" },
      ],
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Flagged for review", detail: "Same amount as INV-2024 · Alder & Finch · 27 Oct 2026." }
      ],
    },
    {
      id: "inv-2024",
      account: "Alder & Finch",
      reference: "INV-2024",
      date: "2026-10-27",
      amount: 2240000,
      expected: 2240000,
      initialStatus: "matched",
      reason: "",
      duplicateOf: "inv-2026",
      remittance: "Remittance advice: INV-2024 · Alder & Finch · $22,400.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2024 and amount $22,400.00 agree. Same amount as INV-2026 (Pennant Group)." }
      ],
    },
    {
      id: "inv-2021",
      account: "Wrenfield Co",
      reference: "INV-2021",
      date: "2026-10-25",
      amount: 512000,
      expected: 512000,
      initialStatus: "matched",
      reason: "",
      remittance: "Remittance advice: INV-2021 · Wrenfield Co · $5,120.00. Reference and amount agree.",
      matchHistory: [
        { at: "2026-11-03T08:58:00", label: "Matched automatically", detail: "Reference INV-2021 and amount $5,120.00 agree." }
      ],
    },
  ],

  /* Net movement ranges. `total` is always the sum of points; `delta` is always
   * last minus first (and equals the sum of period-on-period changes).
   *
   * 9 weeks: 18,000 + 21,500 + 20,800 + 26,400 + 29,600 + 31,200 + 39,900
   *          + 47,360 + 49,342 = $284,102.00; W9 − W1 = +$31,342.00.
   * Quarter: 211,600 + 258,400 + 288,400 = $758,400.00; Nov − Sep = +$76,800.00.
   * Year:    sum of 12 months = $2,864,000.00; Dec − Jan = +$512,400.00.
   */
  ranges: {
    "9w": {
      key: "9w",
      tab: "9 weeks",
      periodLabel: "9 weekly nets",
      sumLabel: "9 weekly nets",
      firstLabel: "W1",
      lastLabel: "W9",
      unit: "week",
      points: [
        { label: "W1", longLabel: "Week 1", value: 1800000 },
        { label: "W2", longLabel: "Week 2", value: 2150000 },
        { label: "W3", longLabel: "Week 3", value: 2080000 },
        { label: "W4", longLabel: "Week 4", value: 2640000 },
        { label: "W5", longLabel: "Week 5", value: 2960000 },
        { label: "W6", longLabel: "Week 6", value: 3120000 },
        { label: "W7", longLabel: "Week 7", value: 3990000 },
        { label: "W8", longLabel: "Week 8", value: 4736000 },
        { label: "W9", longLabel: "Week 9", value: 4934200 }
      ]
    },
    quarter: {
      key: "quarter",
      tab: "Quarter",
      periodLabel: "quarterly nets",
      sumLabel: "3 monthly nets",
      firstLabel: "Sep",
      lastLabel: "Nov",
      unit: "month",
      points: [
        { label: "Sep", longLabel: "September", value: 21160000 },
        { label: "Oct", longLabel: "October", value: 25840000 },
        { label: "Nov", longLabel: "November", value: 28840000 }
      ]
    },
    year: {
      key: "year",
      tab: "Year",
      periodLabel: "yearly nets",
      sumLabel: "12 monthly nets",
      firstLabel: "Jan",
      lastLabel: "Dec",
      unit: "month",
      points: [
        { label: "Jan", longLabel: "January", value: 15800000 },
        { label: "Feb", longLabel: "February", value: 16500000 },
        { label: "Mar", longLabel: "March", value: 17200000 },
        { label: "Apr", longLabel: "April", value: 18000000 },
        { label: "May", longLabel: "May", value: 18800000 },
        { label: "Jun", longLabel: "June", value: 19600000 },
        { label: "Jul", longLabel: "July", value: 20500000 },
        { label: "Aug", longLabel: "August", value: 21400000 },
        { label: "Sep", longLabel: "September", value: 22400000 },
        { label: "Oct", longLabel: "October", value: 23300000 },
        { label: "Nov", longLabel: "November", value: 25860000 },
        { label: "Dec", longLabel: "December", value: 67040000 }
      ]
    }
  },
};
