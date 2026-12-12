// (Claude Code, guided mode) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: smaller card on the right, middle row

  By shipping mode                          <- card title
  Ground  [████████████████░░░░░]  62%
  Air     [█████░░░░░░░░░░░░░░░░]  18%      <- (updated) the mode with the LARGEST share is ORANGE
  Ocean   [████░░░░░░░░░░░░░░░░░]  15%
  Rail    [█░░░░░░░░░░░░░░░░░░░░]   5%
  Air is 6% of shipments, 18% of emissions.  <- small insight sentence at the bottom

  PROPS this component could receive:
    - modes  e.g. [{ mode: "Ground", percent: 62 }, { mode: "Air", percent: 18 }, ...]

  IDEAS:
    - Use modes.map(...) to render one row per mode, with key={m.mode} (Day 8: rendering lists).
    - Each bar's fill width = percent + "%" via an inline style.
    - Give the highest-share row a different className so CSS can make it orange.
    - Simple HTML bars are fine here; no need for Recharts.
*/

function ModeBreakdown({ modes, year }) {
  // (Claude Code, guided mode) Find the mode with the LARGEST share of emissions.
  // It gets the orange highlight, so it changes automatically with the data.
  const top =
    modes.length > 0
      ? modes.reduce((max, m) => (m.percent > max.percent ? m : max))
      : null

  return (
    <section className="card modeCard">
      {/* (Claude Code, agentic) changed: title names the year, since only this year's shipments are counted */}
      <h2 className="cardTitle">Share of {year ? `${year} ` : ''}emissions by shipping mode</h2>
      <p className="smallLabel cardSubtitle">
        Each bar shows how much of your total CO2e comes from that mode.
      </p>
      <ul className="modeList">
        {modes.map((m) => {
          const isTop = top && m.mode === top.mode
          return (
            <li key={m.mode} className={isTop ? 'modeRow topRow' : 'modeRow'}>
              <span className="modeName">{m.mode}</span>
              <span className="modeBarTrack">
                <span
                  className={isTop ? 'modeBarFill topBar' : 'modeBarFill'}
                  style={{ width: `${m.percent}%` }}
                />
              </span>
              <span className="modePercent">{m.percent}%</span>
            </li>
          )
        })}
      </ul>
      {top && (
        <p className="normalText modeNote">
          <span className="legendSwatch" aria-hidden="true" />
          {top.mode} produces the most emissions: {top.percent}% of your total.
        </p>
      )}
    </section>
  )
}

export default ModeBreakdown
