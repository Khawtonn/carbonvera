// (Claude Code) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: top-right of the same card row, next to TotalsCard

  ┌──────────────────────────────────────┐
  │ 2026 goal                            │  <- small label
  │ 10% lower per kg shipped             │  <- the goal
  │ [██████████████████░░░░░]            │  <- progress bar (green fill)
  │ 8% lower so far                      │  <- progress text
  └──────────────────────────────────────┘

  PROPS this component could receive:
    - year           e.g. 2026
    - goalPercent    e.g. 10   (target: 10% lower per kg shipped)
    - currentPercent e.g. 8    (how much lower so far)

  IDEAS:
    - Bar fill width = (currentPercent / goalPercent) * 100 + "%" (here 80%).
      Set it with an inline style: style={{ width: ... }}
    - Accessibility: the native <progress value={8} max={10}> element works
      for screen readers, or add role="progressbar" with aria-valuenow/max to a <div>.
*/

function GoalProgress({ year, goalPercent, currentPercent }) {
  return (
    <section className="card goalCard">
      <p className="smallLabel">{year} goal</p>
      <p className="goalText">{goalPercent}% lower per kg shipped</p>
      <progress
        className="goalBar"
        value={currentPercent}
        max={goalPercent}
        aria-label={`Progress toward the ${year} goal`}
      />
      <p className="normalText">{currentPercent}% lower so far</p>
    </section>
  )
}

export default GoalProgress
