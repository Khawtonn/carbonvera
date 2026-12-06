// (Claude Code) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: smaller card on the right, middle row

  By shipping mode                          <- card title
  Ground  [████████████████░░░░░]  62%
  Air     [█████░░░░░░░░░░░░░░░░]  18%      <- Air bar is ORANGE (highlights the high-emission mode)
  Ocean   [████░░░░░░░░░░░░░░░░░]  15%
  Rail    [█░░░░░░░░░░░░░░░░░░░░]   5%
  Air is 6% of shipments, 18% of emissions.  <- small insight sentence at the bottom

  PROPS this component could receive:
    - modes  e.g. [{ mode: "Ground", percent: 62 }, { mode: "Air", percent: 18 }, ...]
    - (optional) airShareOfShipments  e.g. 6   for the bottom sentence

  IDEAS:
    - Use modes.map(...) to render one row per mode, with key={m.mode} (Day 8: rendering lists).
    - Each bar's fill width = percent + "%" via an inline style.
    - Give the Air row a different className so CSS can make it orange.
    - Simple HTML bars are fine here; no need for Recharts.
*/

function ModeBreakdown({ modes, airShareOfShipments }) {
  const air = modes.find((m) => m.mode === 'Air')

  return (
    <section className="card modeCard">
      <h2 className="cardTitle">By shipping mode</h2>
      <ul className="modeList">
        {modes.map((m) => (
          <li key={m.mode} className="modeRow">
            <span className="modeName">{m.mode}</span>
            <span className="modeBarTrack">
              <span
                className={m.mode === 'Air' ? 'modeBarFill airBar' : 'modeBarFill'}
                style={{ width: `${m.percent}%` }}
              />
            </span>
            <span className="modePercent">{m.percent}%</span>
          </li>
        ))}
      </ul>
      {air && (
        <p className="normalText">
          Air is {airShareOfShipments}% of shipments, {air.percent}% of emissions.
        </p>
      )}
    </section>
  )
}

export default ModeBreakdown
