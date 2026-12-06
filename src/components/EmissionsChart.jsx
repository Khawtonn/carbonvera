// (Claude Code) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: big card on the left, middle row
  (updated) Users can switch between Daily, Weekly, and Monthly bars.

  Monthly emissions (kg CO2e)                          <- card title
     ▇           ▇           ▇
  ▇  ▇  ▇  ▇  █  ▇  ▇  ▇  ▇  ▇
  - - - - - - - - - - - - - - - -  Year average      <- dashed average line
  Jan Feb Mar Apr May Jun Jul Aug Sep Oct              <- x-axis

  - One bar per month (Jan to Oct in the mockup).
  - May is drawn darker because it is the highest month.
  - A dashed horizontal line shows the year's monthly average.

  PROPS this component could receive:
    - data   e.g. [{ month: "Jan", kg: 310 }, { month: "Feb", kg: 280 }, ...]

  IDEAS:
    - Install Recharts first:  npm install recharts
    - Recharts pieces you'll need: ResponsiveContainer, BarChart, Bar, XAxis,
      YAxis, Tooltip, ReferenceLine (y = average, strokeDasharray="4 4" for dashes),
      and Cell (to color the highest month differently).
    - Average = sum of kg / number of months (compute it; don't store it as data).
    - ResponsiveContainer makes the chart shrink on phones (responsive-UI points).
*/

import { useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, Cell } from 'recharts'
import { parseISO } from 'date-fns'
import { PERIODS, emissionsByPeriod } from '../utils/emissionsByPeriod'

function EmissionsChart({ shipments }) {
  // Read today's date once, when the chart first appears (not on every render)
  const [today] = useState(() => new Date())

  // (Claude Code) The chart ends at the latest shipment in the sample data.
  // With real data, end at today instead: const endDate = today
  const endDate =
    shipments.length > 0
      ? shipments.reduce((latest, s) => {
          const d = parseISO(s.date)
          return d > latest ? d : latest
        }, parseISO(shipments[0].date))
      : today

  // Early in the year (e.g. January) there is only one month of data,
  // so start on Weekly; otherwise start on Monthly like the mockup.
  const monthsWithData = new Set(
    shipments
      .filter((s) => s.date.startsWith(String(endDate.getFullYear())))
      .map((s) => s.date.slice(0, 7)),
  ).size
  const [period, setPeriod] = useState(monthsWithData < 2 ? 'week' : 'month')

  // Computed from the data, not stored (Thinking in React: don't duplicate state)
  const data = emissionsByPeriod(shipments, period, endDate)
  const average = data.reduce((sum, d) => sum + d.kg, 0) / data.length
  const highest = Math.max(...data.map((d) => d.kg))
  const p = PERIODS[period]

  return (
    <section className="card chartCard">
      <div className="cardHeader chartHeader">
        <div>
          <h2 className="cardTitle">Emissions by {p.noun} (kg CO2e)</h2>
          <p className="smallLabel">{p.range}</p>
        </div>
        <div className="periodToggle" role="group" aria-label="Group emissions by">
          {Object.entries(PERIODS).map(([key, option]) => (
            <button
              key={key}
              type="button"
              aria-pressed={period === key}
              onClick={() => setPeriod(key)}
            >
              {option.button}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <XAxis
            dataKey="label"
            tickLine={false}
            interval={period === 'month' ? 0 : 'preserveStartEnd'}
            minTickGap={8}
          />
          <YAxis tickLine={false} axisLine={false} width={40} />
          <Tooltip
            formatter={(value) => [`${value} kg`, 'CO2e']}
            labelFormatter={(label, payload) => payload?.[0]?.payload.fullLabel ?? label}
          />
          <ReferenceLine y={average} stroke="#8a918c" strokeDasharray="4 4" />
          <Bar dataKey="kg" name="CO2e">
            {data.map((d) => (
              <Cell
                key={d.fullLabel}
                fill={highest > 0 && d.kg === highest ? '#1f5c46' : '#3a8a6e'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {/* Legend for the dashed line, outside the chart so it never covers a bar */}
      <p className="chartLegend">
        <span className="legendDash" aria-hidden="true" />
        Average: {Math.round(average)} kg per {p.noun}
      </p>
    </section>
  )
}

export default EmissionsChart
