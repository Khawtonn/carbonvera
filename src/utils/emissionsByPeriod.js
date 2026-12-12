// (Claude Code, guided mode) Groups shipments into chart bars by day, week, or month.
// Works the same for sample data now and Firestore shipments later:
// each shipment only needs a `date` ("2026-10-28") and `co2eKg`.
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  startOfMonth,
  startOfYear,
  subDays,
  subWeeks,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  format,
  parseISO,
} from 'date-fns'

const WEEK = { weekStartsOn: 1 } // weeks start on Monday

// One entry per view: which dates to show, how to name each bar,
// and which bar a shipment belongs to.
export const PERIODS = {
  day: {
    button: 'Daily',
    noun: 'day',
    range: 'Last 30 days',
    firstDate: (end) => subDays(startOfDay(end), 29),
    allBars: (interval) => eachDayOfInterval(interval),
    barFor: (date) => startOfDay(date),
    label: (date) => format(date, 'MMM d'),        // "Oct 5"
    fullLabel: (date) => format(date, 'EEE, MMM d'), // "Mon, Oct 5"
  },
  week: {
    button: 'Weekly',
    noun: 'week',
    range: 'Last 12 weeks',
    firstDate: (end) => startOfWeek(subWeeks(end, 11), WEEK),
    allBars: (interval) => eachWeekOfInterval(interval, WEEK),
    barFor: (date) => startOfWeek(date, WEEK),
    label: (date) => format(date, 'MMM d'),
    fullLabel: (date) => `Week of ${format(date, 'MMM d')}`,
  },
  month: {
    button: 'Monthly',
    noun: 'month',
    range: 'This year',
    firstDate: (end) => startOfYear(end),
    allBars: (interval) => eachMonthOfInterval(interval),
    barFor: (date) => startOfMonth(date),
    label: (date) => format(date, 'MMM'),
    fullLabel: (date) => format(date, 'MMMM yyyy'),
  },
}

export function emissionsByPeriod(shipments, period, endDate) {
  const p = PERIODS[period]
  const end = endOfDay(endDate)
  const start = p.firstDate(endDate)

  // Start every bar at 0 so days/weeks with no shipments still show up
  const bars = p.allBars({ start, end })
  const totals = new Map(bars.map((date) => [date.getTime(), 0]))

  for (const s of shipments) {
    const date = parseISO(s.date)
    if (date < start || date > end) continue
    const key = p.barFor(date).getTime()
    if (totals.has(key)) totals.set(key, totals.get(key) + s.co2eKg)
  }

  return bars.map((date) => ({
    label: p.label(date),
    fullLabel: p.fullLabel(date),
    kg: Math.round(totals.get(date.getTime()) * 10) / 10,
  }))
}
