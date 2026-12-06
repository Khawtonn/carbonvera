// (Claude Code) Skeleton, comments, and component code written by Claude Code,
// following the pattern of Khawton's TotalsCard component.

/*
  MOCKUP: big card on the left, middle row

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

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, Cell } from 'recharts'

function MonthlyChart({ data }) {
  // Computed from the data, not stored (Thinking in React: don't duplicate state)
  const average = data.reduce((sum, m) => sum + m.kg, 0) / data.length
  const highest = Math.max(...data.map((m) => m.kg))

  return (
    <section className="card chartCard">
      <h2 className="cardTitle">Monthly emissions (kg CO2e)</h2>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <XAxis dataKey="month" tickLine={false} interval={0} />
          <YAxis tickLine={false} axisLine={false} width={40} />
          <Tooltip formatter={(value) => `${value} kg`} />
          <ReferenceLine y={average} stroke="#8a918c" strokeDasharray="4 4" />
          <Bar dataKey="kg" name="CO2e">
            {data.map((m) => (
              <Cell key={m.month} fill={m.kg === highest ? '#1f5c46' : '#3a8a6e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {/* Legend for the dashed line, outside the chart so it never covers a bar */}
      <p className="chartLegend">
        <span className="legendDash" aria-hidden="true" />
        Year average: {Math.round(average)} kg per month
      </p>
    </section>
  )
}

export default MonthlyChart
