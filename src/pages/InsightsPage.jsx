// (Claude Code, guided mode) Log-in check copied from Khawton's OverviewPage.jsx (Day 14, slide 17).
// (Claude Code, guided mode) Shipment loading copied from Khawton's getShipmentsFromDb (Day 15, slides 12-13).
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'
import { collection, query, where, getDocs } from "firebase/firestore";
import SupplierComparison from '../components/SupplierComparison' // (Claude Code, agentic)

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function InsightsPage() {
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

  // (Claude Code, guided mode) Only shipments with a CO2e count, same as Overview
  const validShipments = shipments.filter((s) => s.date && s.co2eKg != null)
  let totalKg = 0
  for (const s of validShipments) {
    totalKg = totalKg + s.co2eKg
  }

  // ---------- By supplier ----------
  // Group the shipments by supplier (written by Khawton, fixed with Claude Code, guided mode)
  const bySupplier = {}
  for (const s of validShipments) {
    if (!bySupplier[s.supplier]) {
      bySupplier[s.supplier] = { count: 0, co2eKg: 0, weightKg: 0 }
    }
    bySupplier[s.supplier].count = bySupplier[s.supplier].count + 1
    bySupplier[s.supplier].co2eKg = bySupplier[s.supplier].co2eKg + s.co2eKg
    bySupplier[s.supplier].weightKg = bySupplier[s.supplier].weightKg + s.weightKg
  }
  // (Claude Code, guided mode) Turn the groups into rows, biggest emitter first
  const supplierRows = Object.keys(bySupplier)
    .map((name) => ({
      name: name,
      count: bySupplier[name].count,
      co2eKg: bySupplier[name].co2eKg,
      perKg: bySupplier[name].co2eKg / bySupplier[name].weightKg,
    }))
    .sort((a, b) => b.co2eKg - a.co2eKg)

  // ---------- (Claude Code, guided mode) By mode: share of shipments vs share of emissions ----------
  const byMode = {}
  for (const s of validShipments) {
    if (!byMode[s.mode]) {
      byMode[s.mode] = { count: 0, co2eKg: 0 }
    }
    byMode[s.mode].count = byMode[s.mode].count + 1
    byMode[s.mode].co2eKg = byMode[s.mode].co2eKg + s.co2eKg
  }
  const modeRows = Object.keys(byMode)
    .map((mode) => ({
      mode: mode,
      shipmentShare: Math.round((byMode[mode].count / validShipments.length) * 100),
      emissionShare: totalKg > 0 ? Math.round((byMode[mode].co2eKg / totalKg) * 100) : 0,
    }))
    .sort((a, b) => b.emissionShare - a.emissionShare)

  // ---------- (Claude Code, guided mode) By month: the highest month ----------
  const byMonth = {}
  for (const s of validShipments) {
    const month = s.date.slice(0, 7) // "2026-05"
    byMonth[month] = (byMonth[month] || 0) + s.co2eKg
  }
  const topMonth = Object.keys(byMonth).sort((a, b) => byMonth[b] - byMonth[a])[0]

  // ---------- (Claude Code, guided mode) Key findings, written as sentences ----------
  const findings = []
  if (modeRows.length > 0) {
    const m = modeRows[0]
    findings.push(`${m.mode} is ${m.shipmentShare}% of your shipments but ${m.emissionShare}% of your emissions.`)
  }
  if (supplierRows.length > 0) {
    const s = supplierRows[0]
    findings.push(`${s.name} is your biggest source: ${s.co2eKg.toFixed(1)} kg CO2e from ${s.count} shipment${s.count === 1 ? '' : 's'}.`)
  }
  if (topMonth) {
    const [year, month] = topMonth.split('-')
    findings.push(`Your highest month was ${MONTH_NAMES[Number(month) - 1]} ${year}, with ${byMonth[topMonth].toFixed(1)} kg CO2e.`)
  }

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    // (Claude Code, guided mode) <h1> added, same as Khawton's OverviewPage (Day 17, accessibility)
    return <main>
      <h1>Insights</h1>
      <p>Loading…</p>
      </main>
  } else if (user === null) {
    return <main>
      <h1>Insights</h1>
      <p>Please <Link to="/login">log in</Link> to see your insights.</p>
      </main>
  } else if (validShipments.length === 0) {
    return (
      <main>
        <h1>Insights</h1>
        <p className="normalText">No shipments yet. <Link to="/shipments">Add a shipment</Link> to see insights.</p>
      </main>
    )
  } else {
    return (
      <main className="insights">
        <h1>Insights</h1>

        <section className="card">
          <h2 className="cardTitle">Key findings</h2>
          <ul className="findingsList">
            {findings.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="cardTitle">By supplier</h2>
          <p className="smallLabel cardSubtitle">
            "Per kg shipped" lets you compare suppliers fairly, even if you buy more from one of them.
          </p>
          <div className="tableScroll" tabIndex={0} role="region" aria-label="Emissions by supplier (table)">
            <table>
              <thead>
                <tr>
                  <th scope="col">Supplier</th>
                  <th scope="col">Shipments</th>
                  <th scope="col">Total CO2e</th>
                  <th scope="col">CO2e per kg shipped</th>
                </tr>
              </thead>
              <tbody>
                {supplierRows.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.count}</td>
                    <td>{row.co2eKg.toFixed(1)} kg</td>
                    <td>{row.perKg.toFixed(3)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* (Claude Code, agentic) Same product, different suppliers */}
        <SupplierComparison shipments={validShipments} />

        <section className="card">
          <h2 className="cardTitle">By shipping mode</h2>
          <div className="tableScroll" tabIndex={0} role="region" aria-label="Share of shipments and emissions by mode (table)">
            <table>
              <thead>
                <tr>
                  <th scope="col">Mode</th>
                  <th scope="col">Share of shipments</th>
                  <th scope="col">Share of emissions</th>
                </tr>
              </thead>
              <tbody>
                {modeRows.map((row) => (
                  <tr key={row.mode}>
                    <td>{row.mode}</td>
                    <td>{row.shipmentShare}%</td>
                    <td>{row.emissionShare}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    )
  }
}

export default InsightsPage
