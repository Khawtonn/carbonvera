// (Claude Code, agentic) Carbon price slider (FP1 stretch goal 4).
// Turns the year's CO2e into a dollar figure at a carbon price the user chooses.
// It is clearly labeled as an assumption: CarbonVera doesn't know what (if anything)
// the business will actually pay for its emissions.
import { useState } from 'react'

const MODES = ['Ground', 'Air', 'Ocean', 'Rail']

// Quick picks. Only the EPA figure is a published number; the rest are round
// values for trying out low / medium / high assumptions.
const PRESETS = [
  { price: 25, label: '$25' },
  { price: 50, label: '$50' },
  { price: 100, label: '$100' },
  { price: 190, label: '$190', note: "US EPA's 2023 social cost of carbon estimate" },
]

function money(value) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value < 100 ? 2 : 0,
  })
}

function CarbonPrice({ year, totalKg, kgByMode, shipmentCount }) {
  const [price, setPrice] = useState(50) // US dollars per tonne (1,000 kg) of CO2e

  const tonnes = totalKg / 1000
  const yearCost = tonnes * price

  return (
    <section className="card carbonPrice" aria-labelledby="carbonPriceTitle">
      <h2 className="cardTitle" id="carbonPriceTitle">
        Carbon cost <span className="assumptionBadge">Assumption</span>
      </h2>
      <p className="normalText">
        What would your {year} shipping emissions cost if you paid a price for every tonne of CO2e? Move the
        slider to try different prices. <strong>This is not a real bill</strong>, just a way to see how much
        your emissions could matter in dollars.
      </p>

      <div className="priceControl">
        <label htmlFor="carbonPriceSlider">Carbon price (US$ per tonne CO2e)</label>
        <div className="priceRow">
          <input
            id="carbonPriceSlider"
            type="range"
            min="0"
            max="250"
            step="5"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            aria-valuetext={`${price} dollars per tonne`}
          />
          <output htmlFor="carbonPriceSlider" className="priceValue">${price} / tonne</output>
        </div>
        <div className="presetRow" role="group" aria-label="Example prices">
          {PRESETS.map((p) => (
            <button
              key={p.price}
              type="button"
              className="presetButton"
              aria-pressed={price === p.price}
              onClick={() => setPrice(p.price)}
              title={p.note}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="smallLabel">$190 is the US EPA's 2023 estimate of the social cost of carbon (the damage from one more tonne of CO2).</p>
      </div>

      <div className="priceResult" role="status">
        <p className="bigNumber">{money(yearCost)}</p>
        <p className="normalText">
          for {tonnes.toFixed(2)} tonnes of CO2e from {shipmentCount} shipment{shipmentCount === 1 ? '' : 's'} in {year}
          {shipmentCount > 0 && ` (about ${money(yearCost / shipmentCount)} per shipment)`}.
        </p>
      </div>

      <div className="tableScroll" tabIndex={0} role="region" aria-label="Carbon cost by shipping mode (table)">
        <table>
          <caption className="visuallyHidden">Carbon cost by shipping mode at ${price} per tonne</caption>
          <thead>
            <tr>
              <th scope="col">Mode</th>
              <th scope="col">CO2e</th>
              <th scope="col">Cost at ${price} per tonne</th>
            </tr>
          </thead>
          <tbody>
            {MODES.map((mode) => (
              <tr key={mode}>
                <td>{mode}</td>
                <td>{kgByMode[mode].toFixed(1)} kg</td>
                <td>{money((kgByMode[mode] / 1000) * price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default CarbonPrice
