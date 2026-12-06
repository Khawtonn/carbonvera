// Skeleton and comments created with help from Claude Code; data to be filled in by Khawton.

/*
  Hard-coded SAMPLE data copied from the FP1 mockup.
  Components get this data through props, so later you can swap this file
  for real data from Firestore without changing the components.

  Export one thing per component, e.g.:

  export const totals = { year: 2026, totalKg: 3620, carMiles: 9000 }
      -> TotalsCard

  export const goal = { year: 2026, goalPercent: 10, currentPercent: 8 }
      -> GoalProgress

  export const monthlyEmissions = [ { month: "Jan", kg: ... }, ... "Oct" ]
      -> MonthlyChart   (mockup has no numbers; make up values around 250-450,
                         with May the highest)

  export const modeBreakdown = [ Ground 62, Air 18, Ocean 15, Rail 5 ]
      -> ModeBreakdown  (as objects: { mode: "Ground", percent: 62 })

  export const whatIfExample = { shipmentCount: 6, from: "Air", to: "Ocean",
                                 currentKg: 1500, newKg: 400 }
      -> WhatIfPanel    (1,500 - 400 = 1,100 kg less, about 73% lower)

  export const recentShipments = [ the 3 rows from the mockup table ]
      -> RecentShipments
*/

// EXAMPLE (written by Claude Code): the data for TotalsCard.
// `export const` lets other files import it by name:
//   import { totals } from '../data/sampleData'
export const totals = { year: 2026, totalKg: 3620, carMiles: 9000 }

// TODO (Khawton): add goal, monthlyEmissions, modeBreakdown, whatIfExample,
// and recentShipments below, following the same pattern.
export const goal = { year: 2026, goalPercent: 10, currentPercent: 8 }
// (Claude Code) Made-up values shaped like the mockup's bars; May is the highest.
// They add up to 3,620 so they match totals.totalKg.
export const monthlyEmissions = [
  { month: "Jan", kg: 330 },
  { month: "Feb", kg: 290 },
  { month: "Mar", kg: 390 },
  { month: "Apr", kg: 380 },
  { month: "May", kg: 440 },
  { month: "Jun", kg: 370 },
  { month: "Jul", kg: 320 },
  { month: "Aug", kg: 400 },
  { month: "Sep", kg: 380 },
  { month: "Oct", kg: 320 },
]

// (Claude Code) Percentages from the mockup's "By shipping mode" card.
export const modeBreakdown = [
  { mode: "Ground", percent: 62 },
  { mode: "Air", percent: 18 },
  { mode: "Ocean", percent: 15 },
  { mode: "Rail", percent: 5 },
]

// (Claude Code) For the sentence under the mode bars: "Air is 6% of shipments..."
export const airShareOfShipments = 6
export const whatIfExample = { shipmentCount: 6, from: "Air", to: "Ocean",
                                 currentKg: 1500, newKg: 400 }

// (Claude Code) The three rows from the mockup's "Recent shipments" table.
export const recentShipments = [
  { id: 1, date: "10/28", product: "Ceramic mugs", supplier: "Harbor Clay Co.",
    mode: "Ground", co2eKg: 18.4, source: "Estimate" },
  { id: 2, date: "10/22", product: "Bamboo trays", supplier: "Green Fiber Ltd.",
    mode: "Ocean", co2eKg: 54.0, source: "CSV import" },
  { id: 3, date: "10/15", product: "Packaging film", supplier: "Pacific Plastics",
    mode: "Air", co2eKg: 412.5, source: "Manual" },
]