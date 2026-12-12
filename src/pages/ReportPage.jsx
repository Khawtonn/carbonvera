// (Claude Code, guided mode) Log-in check copied from Khawton's OverviewPage.jsx (Day 14, slide 17).
// (Claude Code, guided mode) Shipment loading copied from Khawton's getShipmentsFromDb (Day 15, slides 12-13).
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'
import { collection, query, where, getDocs } from "firebase/firestore";
import CarbonPrice from '../components/CarbonPrice' // (Claude Code, agentic)

const MODES = ['Ground', 'Air', 'Ocean', 'Rail']
// (Claude Code, guided mode) Read the year once, outside the component, same as Overview
const THIS_YEAR = String(new Date().getFullYear())
// (Claude Code, agentic) Today's date for the report header, e.g. "December 11, 2026"
const GENERATED_ON = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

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

  // (Claude Code, agentic) Printable PDF report (FP1 stretch goal 3). The browser's print dialog can
  // "Save as PDF"; the @media print rules in App.css hide the navigation and buttons.
  // The page title becomes the suggested PDF file name, so it is changed just while printing.
  function printReport() {
    const oldTitle = document.title
    document.title = `CarbonVera-${year}-emissions-report`
    window.print()
    document.title = oldTitle
  }

  // (Claude Code, agentic) By supplier, for the printed report
  const bySupplier = {}
  for (const s of yearShipments) {
    if (!bySupplier[s.supplier]) bySupplier[s.supplier] = { count: 0, weightKg: 0, co2eKg: 0 }
    bySupplier[s.supplier].count += 1
    bySupplier[s.supplier].weightKg += s.weightKg
    bySupplier[s.supplier].co2eKg += s.co2eKg
  }
  const supplierRows = Object.keys(bySupplier)
    .map((name) => ({ name, ...bySupplier[name] }))
    .sort((a, b) => b.co2eKg - a.co2eKg)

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
            {/* (Claude Code, agentic) */}
            <button type="button" onClick={printReport} disabled={yearShipments.length === 0}>
              Print / Save as PDF
            </button>
          </div>
        </div>
        {/* (Claude Code, agentic) Who and when, so a printed copy explains itself */}
        <p className="smallLabel reportMeta">
          Prepared for {user.email} · Generated {GENERATED_ON} with CarbonVera
        </p>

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
              <div className="tableScroll" tabIndex={0} role="region" aria-label="Emissions by shipping mode (table)">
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

            {/* (Claude Code, agentic) Carbon price slider, labeled as an assumption */}
            <CarbonPrice year={year} totalKg={totalKg} kgByMode={kgByMode} shipmentCount={yearShipments.length} />

            {/* (Claude Code, agentic) By supplier and every shipment, so the printed report is complete */}
            <section className="card">
              <h2 className="cardTitle">By supplier</h2>
              <div className="tableScroll" tabIndex={0} role="region" aria-label="Emissions by supplier (table)">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Supplier</th>
                      <th scope="col">Shipments</th>
                      <th scope="col">Weight</th>
                      <th scope="col">CO2e</th>
                      <th scope="col">CO2e per kg shipped</th>
                    </tr>
                  </thead>
                  <tbody>
                    {supplierRows.map((row) => (
                      <tr key={row.name}>
                        <td>{row.name}</td>
                        <td>{row.count}</td>
                        <td>{row.weightKg.toLocaleString()} kg</td>
                        <td>{row.co2eKg.toFixed(1)} kg</td>
                        <td>{(row.co2eKg / row.weightKg).toFixed(3)} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2 className="cardTitle">All shipments in {year}</h2>
              <div className="tableScroll" tabIndex={0} role="region" aria-label="All shipments in the report year (table)">
                <table className="reportShipments">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Product</th>
                      <th scope="col">Supplier</th>
                      <th scope="col">Mode</th>
                      <th scope="col">Weight</th>
                      <th scope="col">Route</th>
                      <th scope="col">Distance</th>
                      <th scope="col">CO2e</th>
                      <th scope="col">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {yearShipments.map((s) => (
                      <tr key={s.id}>
                        <td>{s.date}</td>
                        <td>{s.product}</td>
                        <td>{s.supplier}</td>
                        <td>{s.mode}</td>
                        <td>{s.weightKg} kg</td>
                        <td>{s.origin} → {s.destination}</td>
                        <td>{s.distanceKm != null ? `${Math.round(s.distanceKm).toLocaleString()} km` : '—'}</td>
                        <td>{s.co2eKg.toFixed(1)} kg</td>
                        <td>{s.source}</td>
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
