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
import { auth, db } from '../firebase'
import { collection, query, where, getDocs } from "firebase/firestore";
// (Claude Code) Goal and What if? still use sample data until their own steps.
import { goal, whatIfExample } from '../data/sampleData'

// (Claude Code) Read the year once, outside the component, so it does not change between renders
const THIS_YEAR = new Date().getFullYear()

function OverviewPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
  const [shipments, setShipments] = useState([])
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

  useEffect(() => {
    async function getShipmentsFromDb() {
      try {
        const q = query(collection(db, "shipments"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const fetchedShipments = querySnapshot.docs.map((shipment) => ({...shipment.data(), id: shipment.id }));
        setShipments(fetchedShipments);
      } catch (e) {
        console.error("Error fetching shipments: ", e);
      }
    }
    if (user) {
      getShipmentsFromDb();
    }
  }, [user]);

  // Total CO2e of all shipments (loop written by Khawton)
  let totalKg = 0
  for (const s of shipments) {
    totalKg = totalKg + (s.co2eKg || 0)
  }

  // (Claude Code) Car comparison: the US EPA says an average car emits about 0.4 kg CO2 per mile.
  const carMiles = Math.round(totalKg / 0.4)

  // (Claude Code) Share by mode: the same loop as above, but adding into one total per mode.
  const kgByMode = { Ground: 0, Air: 0, Ocean: 0, Rail: 0 }
  for (const s of shipments) {
    kgByMode[s.mode] = kgByMode[s.mode] + (s.co2eKg || 0)
  }
  const modes = Object.keys(kgByMode).map((mode) => ({
    mode: mode,
    percent: totalKg > 0 ? Math.round((kgByMode[mode] / totalKg) * 100) : 0,
  }))

  // (Claude Code) Chart and table only use shipments that have a date and a CO2e.
  const validShipments = shipments.filter((s) => s.date && s.co2eKg != null)

  // (Claude Code) Newest 3 shipments for the Recent table.
  // Suggested by Claude: the dates are "YYYY-MM-DD" text, so localeCompare sorts them by date.
  const recent = [...validShipments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    return <main><p>Loading…</p></main>
  } else if (user === null) {
    return <main><p>Please <Link to="/login">log in</Link> to see your dashboard.</p></main>
  } else {
    return (
      <main className="overview">
        <h1>Overview</h1>
        {/* (Claude Code) Empty state for a new account with no shipments yet */}
        {validShipments.length === 0 && (
          <p className="normalText">
            No shipments yet. <Link to="/shipments">Add your first shipment</Link> to see your emissions here.
          </p>
        )}
        <TotalsCard year={THIS_YEAR} totalKg={Math.round(totalKg)} carMiles={carMiles} />
        <GoalProgress
          year={goal.year}
          goalPercent={goal.goalPercent}
          currentPercent={goal.currentPercent}
        />
        <EmissionsChart shipments={validShipments} />
        <ModeBreakdown modes={modes} />
        <WhatIfPanel
          shipmentCount={whatIfExample.shipmentCount}
          from={whatIfExample.from}
          to={whatIfExample.to}
          currentKg={whatIfExample.currentKg}
          newKg={whatIfExample.newKg}
        />
        <RecentShipments shipments={recent} />
      </main>
    )
  }
}

export default OverviewPage
