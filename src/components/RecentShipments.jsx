// (Claude Code, guided mode) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: full-width card at the bottom of the Overview page

  Recent shipments                                                    View all  <- link to /shipments
  DATE   PRODUCT         SUPPLIER           MODE     CO2E       DATA SOURCE
  10/28  Ceramic mugs    Harbor Clay Co.    Ground   18.4 kg    Estimate
  10/22  Bamboo trays    Green Fiber Ltd.   Ocean    54.0 kg    CSV import
  10/15  Packaging film  Pacific Plastics   Air      412.5 kg   Manual

  PROPS this component could receive:
    - shipments  e.g. [{ id: 1, date: "10/28", product: "Ceramic mugs",
                         supplier: "Harbor Clay Co.", mode: "Ground",
                         co2eKg: 18.4, source: "Estimate" }, ...]

  IDEAS:
    - Use a real <table> with <thead>/<tbody> and <th> headers (good for screen readers).
    - shipments.map(...) to make one <tr> per shipment, with key={s.id}.
    - co2eKg.toFixed(1) + " kg" gives "54.0 kg".
    - "View all" = <Link to="/shipments">View all</Link> (React Router).
    - On phones a wide table overflows: wrap it in a <div> with overflow-x: auto.
*/

import { Link } from 'react-router-dom'

function RecentShipments({ shipments }) {
  return (
    <section className="card recentCard">
      <div className="cardHeader">
        <h2 className="cardTitle">Recent shipments</h2>
        <Link to="/shipments">View all</Link>
      </div>
      <div className="tableScroll" tabIndex={0} role="region" aria-label="Recent shipments (table)">
        <table>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Product</th>
              <th scope="col">Supplier</th>
              <th scope="col">Mode</th>
              <th scope="col">CO2e</th>
              <th scope="col">Data source</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s.id}>
                <td>{s.date}</td>
                <td>{s.product}</td>
                <td>{s.supplier}</td>
                {/* (Claude Code, agentic) changed: mode and source shown as chips */}
                <td><span className={`modeChip mode${s.mode}`}>{s.mode}</span></td>
                <td className="num">{s.co2eKg.toFixed(1)} kg</td>
                <td><span className="sourceChip">{s.source}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default RecentShipments
