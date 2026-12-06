// (Claude Code) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: full-width light-green panel below the charts

  What if?                                                       <- title
  Suggested from your air shipments. Change any field and calculate.
  Shipments              From           To
  [6 air shipments ▾]    [Air ▾]        [Ocean ▾]   (Calculate)   ┌────────────────────────────┐
                         (greyed out)                             │ 1,100 kg less              │
                                                                  │ About 73% lower. Ocean     │
                                                                  │ takes longer.              │
                                                                  └────────────────────────────┘

  - "From" is disabled: it is the mode the selected shipments already use.
  - "To" is the mode to compare with (Ground, Air, Ocean, Rail).
  - Calculate shows the difference in kg and %, plus a trade-off note.

  FOR THE STATIC VERSION (before Monday):
    - Just render the <select>s, the button, and the hard-coded result box.

  LATER (interactive version):
    - useState for the selected shipments, the "To" mode, and the result.
    - Controlled <select>s (Day 8: controlled components): value + onChange.
    - On Calculate: estimate emissions for the new mode, then
      difference = currentKg - newKg, percent = difference / currentKg * 100.
    - Every <select> needs a <label> (accessibility).
*/

const MODES = ['Ground', 'Air', 'Ocean', 'Rail']

// (Claude Code) Savings at or above this percentage count as a "big" saving (green).
// Smaller savings are yellow; any increase in emissions is red.
const BIG_SAVING_PERCENT = 25

function WhatIfPanel({ shipmentCount, from, to, currentKg, newKg }) {
  // Static version: the result is calculated from the sample data.
  // Later, useState + controlled <select>s will make it interactive.
  // (Claude Code) Works in both directions: a cleaner mode (lower) or a dirtier one (higher).
  const diffKg = newKg - currentKg
  const isLower = diffKg < 0
  const percentChange = Math.round((Math.abs(diffKg) / currentKg) * 100)

  // (Claude Code) Pick the color tier for the result box
  let tier = 'neutral'                                   // no change: grey
  if (diffKg > 0) tier = 'worse'                         // more emissions: red
  else if (diffKg < 0 && percentChange >= BIG_SAVING_PERCENT) tier = 'bigSaving'   // green
  else if (diffKg < 0) tier = 'smallSaving'              // yellow

  return (
    <section className="whatIfPanel">
      <h2 className="cardTitle">What if?</h2>
      <p className="normalText">Suggested from your air shipments. Change any field and calculate.</p>

      <div className="whatIfForm">
        <label>
          Shipments
          <select defaultValue="suggested">
            <option value="suggested">
              {shipmentCount} {from.toLowerCase()} shipments
            </option>
          </select>
        </label>

        <label>
          From
          <select defaultValue={from} disabled>
            <option value={from}>{from}</option>
          </select>
        </label>

        <label>
          To
          <select defaultValue={to}>
            {MODES.map((mode) => (
              <option key={mode} value={mode}>{mode}</option>
            ))}
          </select>
        </label>

        <button type="button">Calculate</button>
      </div>

      {/* (Claude Code) The percentage is the headline; kg is the supporting detail */}
      <div className={`whatIfResult ${tier}`}>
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
          ({currentKg.toLocaleString()} → {newKg.toLocaleString()} kg)
        </p>
        {isLower && <p className="normalText">{to} usually takes longer.</p>}
      </div>
    </section>
  )
}

export default WhatIfPanel
