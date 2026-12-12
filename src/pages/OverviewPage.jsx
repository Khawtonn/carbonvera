// Overview page: TotalsCard usage and the log-in check written by Khawton;
// (Claude Code, guided mode) the other five components added in the same pattern,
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
import { collection, query, where, getDocs, doc, getDoc, setDoc } from "firebase/firestore";

// (Claude Code, guided mode) Read the year once, outside the component, so it does not change between renders
const THIS_YEAR = new Date().getFullYear()

function OverviewPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
  const [shipments, setShipments] = useState([])
  const [goalPercent, setGoalPercent] = useState(10) // (Claude Code, guided mode) 10% until the user saves their own goal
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
    // (Claude Code, guided mode) Load this user's saved goal, if they have one.
    // Suggested by Claude: getDoc reads ONE document by its id (here the user's uid),
    // so each user has exactly one goal. The slides only cover getDocs for many documents.
    async function getGoalFromDb() {
      try {
        const goalSnap = await getDoc(doc(db, "goals", user.uid));
        if (goalSnap.exists()) {
          setGoalPercent(goalSnap.data().percent);
        }
      } catch (e) {
        console.error("Error fetching goal: ", e);
      }
    }
    if (user) {
      getShipmentsFromDb();
      getGoalFromDb();
    }
  }, [user]);

  async function saveGoal(newPercent) {
    try {
      await setDoc( doc(db, "goals", user.uid), {
        percent: newPercent, userId: user.uid
      })
      setGoalPercent(newPercent)
    } catch (e) {
      console.error("Error saving goal: ", e);
    }
  }

  // (Claude Code, agentic) changed: the totals card says "Emissions in <this year>", so the total and the
  // mode shares now only count this year's shipments (they used to add every year together)
  const thisYearShipments = shipments.filter((s) => s.date && s.date.startsWith(String(THIS_YEAR)))

  // Total CO2e of this year's shipments (loop written by Khawton)
  let totalKg = 0
  for (const s of thisYearShipments) {
    totalKg = totalKg + (s.co2eKg || 0)
  }

  // (Claude Code, guided mode) Car comparison: the US EPA says an average car emits about 0.4 kg CO2 per mile.
  const carMiles = Math.round(totalKg / 0.4)

  // (Claude Code, guided mode) Share by mode: the same loop as above, but adding into one total per mode.
  const kgByMode = { Ground: 0, Air: 0, Ocean: 0, Rail: 0 }
  for (const s of thisYearShipments) {
    kgByMode[s.mode] = kgByMode[s.mode] + (s.co2eKg || 0)
  }
  const modes = Object.keys(kgByMode).map((mode) => ({
    mode: mode,
    percent: totalKg > 0 ? Math.round((kgByMode[mode] / totalKg) * 100) : 0,
  }))

  // (Claude Code, guided mode) Chart and table only use shipments that have a date and a CO2e.
  const validShipments = shipments.filter((s) => s.date && s.co2eKg != null)

  // (Claude Code, guided mode) Goal progress: compare CO2e per kg shipped this year with last year.
  // "Per kg shipped" means shipping more does not count against you, only shipping dirtier.
  function kgCo2ePerKgShipped(year) {
    let co2e = 0
    let weight = 0
    for (const s of validShipments) {
      if (s.date.startsWith(String(year))) {
        co2e = co2e + s.co2eKg
        weight = weight + s.weightKg
      }
    }
    return weight > 0 ? co2e / weight : null // null = no shipments that year
  }
  const thisYear = kgCo2ePerKgShipped(THIS_YEAR)
  const lastYear = kgCo2ePerKgShipped(THIS_YEAR - 1)
  const currentPercent =
    thisYear != null && lastYear != null ? Math.round(((lastYear - thisYear) / lastYear) * 100) : null

  // (Claude Code, guided mode) Newest 3 shipments for the Recent table.
  // Suggested by Claude: the dates are "YYYY-MM-DD" text, so localeCompare sorts them by date.
  const recent = [...validShipments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    return <main>
      <h1>Overview</h1>
      <p>Loading…</p>
      </main>
  } else if (user === null) {
    return <main>
      <h1>Overview</h1>
      <p>Please <Link to="/login">log in</Link> to see your dashboard.</p>
      </main>
  } else {
    return (
      <main className="overview">
        <h1>Overview</h1>
        {/* (Claude Code, guided mode) Empty state for a new account with no shipments yet */}
        {validShipments.length === 0 && (
          <p className="normalText">
            No shipments yet. <Link to="/shipments">Add your first shipment</Link> to see your emissions here.
          </p>
        )}
        <TotalsCard year={THIS_YEAR} totalKg={Math.round(totalKg)} carMiles={carMiles} />
        <GoalProgress
          year={THIS_YEAR}
          goalPercent={goalPercent}
          currentPercent={currentPercent}
          onSave={saveGoal}
        />
        <EmissionsChart shipments={validShipments} />
        <ModeBreakdown modes={modes} year={THIS_YEAR} />
        <WhatIfPanel shipments={validShipments} />
        <RecentShipments shipments={recent} />
      </main>
    )
  }
}

export default OverviewPage
