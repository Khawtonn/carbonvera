// (Claude Code, guided mode) Skeleton, comments, and component code written by Claude Code,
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

// (Claude Code, guided mode) Interactive version: shows real progress and lets the user change the goal.
import { useState } from 'react'

function GoalProgress({ year, goalPercent, currentPercent, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")

  function startEditing() {
    setDraft(String(goalPercent))
    setEditing(true)
  }

  function submitGoal(e) {
    e.preventDefault()
    onSave(Number(draft))
    setEditing(false)
  }

  return (
    <section className="card goalCard">
      <p className="smallLabel">{year} goal</p>

      {editing ? (
        <form onSubmit={submitGoal} className="goalForm">
          <label htmlFor="goalPercent">Lower CO2e per kg shipped than last year by (%)</label>
          <input value={draft}
            type="number" id="goalPercent" name="goalPercent" min="1" max="100" required
            onChange={(e) => setDraft(e.target.value)}/>
          <button type="submit">Save</button>
          <button type="button" className="linkButton" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : (
        <p className="goalText">
          {goalPercent}% lower per kg shipped{' '}
          <button type="button" className="linkButton" onClick={startEditing}>Edit goal</button>
        </p>
      )}

      {currentPercent == null ? (
        // (Claude Code, guided mode) Progress needs last year to compare with
        <p className="normalText">Add shipments from {year - 1} and {year} to see your progress.</p>
      ) : (
        <>
          {/* Suggested by Claude: the bar can't go below 0, so a negative result shows as empty */}
          <progress
            className="goalBar"
            value={Math.max(0, Math.min(currentPercent, goalPercent))}
            max={goalPercent}
            aria-label={`Progress toward the ${year} goal`}
          />
          <p className="normalText">
            {currentPercent >= 0
              ? `${currentPercent}% lower so far`
              : `${Math.abs(currentPercent)}% higher than last year so far`}
          </p>
        </>
      )}
    </section>
  )
}

export default GoalProgress
