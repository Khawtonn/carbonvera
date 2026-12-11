// Overview page: TotalsCard usage and the log-in check written by Khawton;
// (Claude Code) the other five components added in the same pattern,
// plus the 'checking' state and unsubscribe in the log-in check.
import TotalsCard from '../components/TotalsCard'
import GoalProgress from '../components/GoalProgress'
import EmissionsChart from '../components/EmissionsChart'
import ModeBreakdown from '../components/ModeBreakdown'
import WhatIfPanel from '../components/WhatIfPanel'
import RecentShipments from '../components/RecentShipments'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import {
  totals,
  goal,
  sampleShipments,
  modeBreakdown,
  whatIfExample,
  recentShipments,
} from '../data/sampleData'

function OverviewPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
      setChecking(false)
    })
    return unsubscribe // Suggested by Claude to stop listening when you leave this page (the slides do not do this)
  }, [])

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    return <main><p>Loading…</p></main>
  } else if (user === null) {
    return <main><p>Please <Link to="/login">log in</Link> to see your dashboard.</p></main>
  } else {
    return (
      <main className="overview">
        <h1>Overview</h1>
        <TotalsCard year={totals.year} totalKg={totals.totalKg} carMiles={totals.carMiles} />
        <GoalProgress
          year={goal.year}
          goalPercent={goal.goalPercent}
          currentPercent={goal.currentPercent}
        />
        <EmissionsChart shipments={sampleShipments} />
        <ModeBreakdown modes={modeBreakdown} />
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
}

export default OverviewPage
