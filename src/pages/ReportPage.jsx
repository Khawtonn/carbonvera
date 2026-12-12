// (Claude Code, guided mode) Log-in check copied from Khawton's OverviewPage.jsx (Day 14, slide 17).
// (Claude Code, guided mode) Shipment loading copied from Khawton's getShipmentsFromDb (Day 15, slides 12-13).
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'
import { collection, query, where, getDocs } from "firebase/firestore";

const MODES = ['Ground', 'Air', 'Ocean', 'Rail']
// (Claude Code, guided mode) Read the year once, outside the component, same as Overview
const THIS_YEAR = String(new Date().getFullYear())

function ReportPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
  const [shipments, setShipments] = useState([])
  const [year, setYear] = useState(THIS_YEAR)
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

  // (Claude Code, guided mode) Only this year's shipments that have a CO2e, oldest first
  const validShipments = shipments.filter((s) => s.date && s.co2eKg != null)
  const years = [...new Set(validShipments.map((s) => s.date.slice(0, 4)))].sort().reverse()
  if (!years.includes(year)) years.unshift(year)
  const yearShipments = validShipments
    .filter((s) => s.date.startsWith(year))
    .sort((a, b) => a.date.localeCompare(b.date))

  // (Claude Code, guided mode) Year totals, the same loop pattern as Overview
  let totalKg = 0
  let totalWeightKg = 0
  const kgByMode = { Ground: 0, Air: 0, Ocean: 0, Rail: 0 }
  for (const s of yearShipments) {
    totalKg = totalKg + s.co2eKg
    totalWeightKg = totalWeightKg + s.weightKg
    kgByMode[s.mode] = kgByMode[s.mode] + s.co2eKg
  }

  function downloadCsv() {
    // CSV export (rows written by Khawton)
    const header = ["Date", "Product", "Supplier", "Mode", "Weight (kg)", "From", "To",
                    "Distance (km)", "CO2e (kg)", "Data source"]
    const rows = yearShipments.map((s) => [s.date, s.product, s.supplier, s.mode, s.weightKg, s.origin, s.destination, s.distanceKm.toFixed(1), s.co2eKg.toFixed(2), s.source])
    const lines = [header].concat(rows).map((row) => row.map((value) => '"' + value + '"').join(","))
    const csv = lines.join("\n")
    // Suggested by Claude: make the browser download the text as a file (not in the slides)
    const blob = new Blob([csv], { type: "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "carbonvera-" + year + ".csv"
    link.click()
    URL.revokeObjectURL(link.href)
  }

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    // (Claude Code, guided mode) <h1> added, same as Khawton's OverviewPage (Day 17, accessibility)
    return <main>
      <h1>Report</h1>
      <p>Loading…</p>
      </main>
  } else if (user === null) {
    return <main>
      <h1>Report</h1>
      <p>Please <Link to="/login">log in</Link> to see your report.</p>
      </main>
  } else {
    return (
      <main className="report">
        <div className="reportHeader">
          <h1>{year} Shipping Emissions Report</h1>
          <div className="reportActions">
            <label htmlFor="reportYear">Year</label>
            <select id="reportYear" value={year} onChange={(e) => setYear(e.target.value)}>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <button type="button" onClick={downloadCsv} disabled={yearShipments.length === 0}>
              Export CSV
            </button>
          </div>
        </div>

        {yearShipments.length === 0 ? (
          <p className="normalText">
            No shipments in {year}. <Link to="/shipments">Add a shipment</Link> to build your report.
          </p>
        ) : (
          <>
            <section className="card">
              <h2 className="cardTitle">Summary</h2>
              <dl className="reportSummary">
                <div><dt>Total emissions</dt><dd>{totalKg.toFixed(1)} kg CO2e</dd></div>
                <div><dt>Shipments</dt><dd>{yearShipments.length}</dd></div>
                <div><dt>Weight shipped</dt><dd>{totalWeightKg.toLocaleString()} kg</dd></div>
                <div><dt>CO2e per kg shipped</dt><dd>{(totalKg / totalWeightKg).toFixed(3)} kg</dd></div>
              </dl>
            </section>

            <section className="card">
              <h2 className="cardTitle">By shipping mode</h2>
              <div className="tableScroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Mode</th>
                      <th scope="col">CO2e</th>
                      <th scope="col">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MODES.map((mode) => (
                      <tr key={mode}>
                        <td>{mode}</td>
                        <td>{kgByMode[mode].toFixed(1)} kg</td>
                        <td>{totalKg > 0 ? Math.round((kgByMode[mode] / totalKg) * 100) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* (Claude Code, guided mode) "How each figure was calculated", promised in the FP1 proposal */}
            <section className="card">
              <h2 className="cardTitle">How these figures were calculated</h2>
              <ul className="findingsList">
                <li>
                  <strong>Distance:</strong> road distance between the two cities from OpenRouteService
                  (HeiGIT). When there is no road route (for example across an ocean), the straight-line
                  distance is used.
                </li>
                <li>
                  <strong>Emissions:</strong> each shipment's weight × distance × a US EPA freight emission
                  factor for its mode, calculated by the Climatiq API when the shipment was added.
                </li>
                <li>
                  <strong>CO2e per kg shipped:</strong> total CO2e ÷ total weight, so shipping more does not
                  by itself count as doing worse.
                </li>
                <li>
                  <strong>Data source:</strong> every shipment in the CSV lists where its number came from
                  (for example "Estimate"). These are estimates, not measured emissions.
                </li>
              </ul>
            </section>
          </>
        )}
      </main>
    )
  }
}

export default ReportPage
