// (Claude Code, agentic) Compare suppliers for the same product (FP1 stretch goal 2).
// Pick a product that comes from 2+ suppliers and see each supplier's CO2e per kg shipped,
// plus how much would be saved if all of it came from the cleanest supplier.
import { useState } from 'react'
import { compareSuppliersByProduct } from '../utils/supplierComparison'

function SupplierComparison({ shipments }) {
  const comparisons = compareSuppliersByProduct(shipments)
  const [chosen, setChosen] = useState('')

  if (comparisons.length === 0) {
    return (
      <section className="card supplierCompare" aria-labelledby="compareTitle">
        <h2 className="cardTitle" id="compareTitle">Compare suppliers for the same product</h2>
        <p className="normalText">
          When you buy the same product from two or more suppliers, this compares their emissions. Use the same
          product name for each shipment (for example "Ceramic mugs") so they can be matched.
        </p>
      </section>
    )
  }

  // Default to the product with the biggest possible saving
  const current = comparisons.find((c) => c.product === chosen) ?? comparisons[0]
  const worstPerKg = current.suppliers[current.suppliers.length - 1].perKg

  return (
    <section className="card supplierCompare" aria-labelledby="compareTitle">
      <div className="compareHeader">
        <h2 className="cardTitle" id="compareTitle">Compare suppliers for the same product</h2>
        <div className="field compareSelect">
          <label htmlFor="compareProduct">Product</label>
          <select id="compareProduct" value={current.product} onChange={(e) => setChosen(e.target.value)}>
            {comparisons.map((c) => (
              <option key={c.product} value={c.product}>
                {c.product} ({c.suppliers.length} suppliers)
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="smallLabel cardSubtitle">CO2e per kg shipped. Shorter bars are better.</p>
      <ul className="compareList">
        {current.suppliers.map((s) => {
          const isBest = s.name === current.best.name
          return (
            <li key={s.name} className={isBest ? 'compareRow bestRow' : 'compareRow'}>
              <span className="compareName">
                {s.name}
                {isBest && <span className="bestBadge">Lowest</span>}
                <span className="compareMeta">
                  {s.count} shipment{s.count === 1 ? '' : 's'} · {s.modes.join(', ')}
                </span>
              </span>
              <span className="modeBarTrack" aria-hidden="true">
                <span
                  className={isBest ? 'modeBarFill' : 'modeBarFill otherBar'}
                  style={{ width: `${Math.max(2, (s.perKg / worstPerKg) * 100)}%` }}
                />
              </span>
              <span className="compareValue">{s.perKg.toFixed(3)} kg</span>
            </li>
          )
        })}
      </ul>

      <p className="normalText compareResult" role="status">
        {current.savingKg > 0.05 ? (
          <>
            If all your {current.product.toLowerCase()} came from <strong>{current.best.name}</strong>, these
            shipments would have emitted about <strong>{current.savingKg.toFixed(1)} kg CO2e less</strong> (
            {current.savingPercent}% lower: {current.currentKg.toFixed(1)} → {current.ifBestKg.toFixed(1)} kg).
          </>
        ) : (
          <>Your suppliers for {current.product.toLowerCase()} have about the same emissions per kg.</>
        )}
      </p>
      <p className="smallLabel">
        The difference usually comes from the shipping mode and distance, not the supplier itself, so a closer
        supplier or a slower mode can matter more than switching companies.
      </p>
    </section>
  )
}

export default SupplierComparison
