import { useState } from 'react'
import { getCo2eKg } from '../utils/apis'

const MODES = ['Ground', 'Air', 'Ocean', 'Rail']

// (Claude Code, guided mode) Savings at or above this percentage count as a "big" saving (green).
// Smaller savings are yellow; any increase in emissions is red.
const BIG_SAVING_PERCENT = 25

// (Claude Code, guided mode) Interactive version: the user picks shipments by mode and a new mode,
// and Calculate asks Climatiq (getCo2eKg) what those shipments would emit.
function WhatIfPanel({ shipments }) {
  const [fromMode, setFromMode] = useState("Air")
  const [toMode, setToMode] = useState("Ocean")
  const [result, setResult] = useState(null) // { currentKg, newKg, to } after Calculate
  const [calculating, setCalculating] = useState(false)

  // (Claude Code, guided mode) How many shipments use each mode, for the "Shipments" dropdown
  const countByMode = {}
  for (const s of shipments) {
    countByMode[s.mode] = (countByMode[s.mode] || 0) + 1
  }
  // Suggested by Claude: if you have no shipments of the chosen mode (e.g. no Air yet),
  // fall back to the first mode you do have, so the dropdown never shows an empty choice
  const activeFrom = countByMode[fromMode] ? fromMode : MODES.find((mode) => countByMode[mode])
  const selected = shipments.filter((s) => s.mode === activeFrom)

  async function calculate() {
    setCalculating(true)
    try {
      let currentKg = 0
      let tonneKm = 0
      for (const s of selected) {
        // 1. add s.co2eKg to currentKg (same as your totalKg loop)
        currentKg = currentKg + s.co2eKg
        // 2. tonneKm = tonneKm + (s.weightKg / 1000) * s.distanceKm
        tonneKm = tonneKm + (s.weightKg / 1000) * s.distanceKm
      }
      const newKg = await getCo2eKg(1000, tonneKm, toMode)
      setResult({ currentKg: currentKg, newKg: newKg, to: toMode })
    } catch (e) {
      console.error("Error calculating what-if: ", e);
    }
    setCalculating(false)
  }

  return (
    <section className="whatIfPanel">
      <h2 className="cardTitle">What if?</h2>
      <p className="normalText">Pick some shipments and a different mode, then calculate.</p>

      <div className="whatIfForm">
        <label>
          Shipments
          <select value={activeFrom} onChange={(e) => { setFromMode(e.target.value); setResult(null) }}>
            {MODES.filter((mode) => countByMode[mode]).map((mode) => (
              <option key={mode} value={mode}>
                {countByMode[mode]} {mode.toLowerCase()} shipments
              </option>
            ))}
          </select>
        </label>

        <label>
          From
          <select value={activeFrom} disabled>
            <option value={activeFrom}>{activeFrom}</option>
          </select>
        </label>

        <label>
          To
          <select value={toMode} onChange={(e) => { setToMode(e.target.value); setResult(null) }}>
            {MODES.map((mode) => (
              <option key={mode} value={mode}>{mode}</option>
            ))}
          </select>
        </label>

        <button type="button" onClick={calculate} disabled={calculating || selected.length === 0}>
          {calculating ? "Calculating…" : "Calculate"}
        </button>
      </div>

      {result && <WhatIfResult {...result} />}
    </section>
  )
}

// (Claude Code, guided mode) The result box, moved out of WhatIfPanel unchanged so it only shows after Calculate.
function WhatIfResult({ currentKg, newKg, to }) {
  // (Claude Code, guided mode) Works in both directions: a cleaner mode (lower) or a dirtier one (higher).
  const diffKg = Math.round((newKg - currentKg) * 10) / 10 // one decimal place, so small shipments still show a change
  const isLower = diffKg < 0
  const percentChange = Math.round((Math.abs(newKg - currentKg) / currentKg) * 100)

  // (Claude Code, guided mode) Pick the color tier for the result box
  let tier = 'neutral'                                   // no change: grey
  if (diffKg > 0) tier = 'worse'                         // more emissions: red
  else if (diffKg < 0 && percentChange >= BIG_SAVING_PERCENT) tier = 'bigSaving'   // green
  else if (diffKg < 0) tier = 'smallSaving'              // yellow

  return (
      <div className={`whatIfResult ${tier}`} role="status">
        <p className="bigNumber">
          {diffKg === 0 ? (
            'No change'
          ) : (
            <>
              <span aria-hidden="true">{isLower ? '▼ ' : '▲ '}</span>
              {percentChange}% {isLower ? 'lower' : 'higher'}
            </>
          )}
        </p>
        <p className="normalText">
          <strong>
            {Math.abs(diffKg).toLocaleString()} kg CO2e {isLower ? 'less' : 'more'}
          </strong>{' '}
          ({Math.round(currentKg).toLocaleString()} → {Math.round(newKg).toLocaleString()} kg)
        </p>
        {isLower && <p className="normalText">{to} usually takes longer.</p>}
      </div>
  )
}

export default WhatIfPanel
