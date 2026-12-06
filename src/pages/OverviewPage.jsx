// Overview page: TotalsCard usage written by Khawton;
// (Claude Code) the other five components added in the same pattern.
import TotalsCard from '../components/TotalsCard'
import GoalProgress from '../components/GoalProgress'
import MonthlyChart from '../components/MonthlyChart'
import ModeBreakdown from '../components/ModeBreakdown'
import WhatIfPanel from '../components/WhatIfPanel'
import RecentShipments from '../components/RecentShipments'
import {
  totals,
  goal,
  monthlyEmissions,
  modeBreakdown,
  airShareOfShipments,
  whatIfExample,
  recentShipments,
} from '../data/sampleData'

function OverviewPage() {
  return (
    <main className="overview">
      <h1>Overview</h1>
      <TotalsCard year={totals.year} totalKg={totals.totalKg} carMiles={totals.carMiles} />
      <GoalProgress
        year={goal.year}
        goalPercent={goal.goalPercent}
        currentPercent={goal.currentPercent}
      />
      <MonthlyChart data={monthlyEmissions} />
      <ModeBreakdown modes={modeBreakdown} airShareOfShipments={airShareOfShipments} />
      <WhatIfPanel
        shipmentCount={whatIfExample.shipmentCount}
        from={whatIfExample.from}
        to={whatIfExample.to}
        currentKg={whatIfExample.currentKg}
        newKg={whatIfExample.newKg}
      />
      <RecentShipments shipments={recentShipments} />
    </main>
  )
}

export default OverviewPage
