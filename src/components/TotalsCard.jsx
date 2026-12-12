// Skeleton and comments created with help from Claude Code (guided mode); component code to be written by Khawton.

/*
  MOCKUP: top-left card on the Overview page

  ┌──────────────────────────────────────────────────────────┐
  │ Emissions in 2026                                         │  <- small label (year comes from props)
  │ 3,620 kg CO2e                                             │  <- big number (the yearly total)
  │ About the same as an average car driving 9,000 miles.     │  <- everyday comparison
  └──────────────────────────────────────────────────────────┘

  PROPS this component could receive (from sampleData.js for now):
    - year         e.g. 2026
    - totalKg      e.g. 3620
    - carMiles     e.g. 9000

  IDEAS:
    - Wrap it in a <section> so it reads as its own card.
    - Use totalKg.toLocaleString() to get "3,620" with the comma.
    - Later (real data): totalKg = sum of every shipment's CO2e for the year.
*/
function TotalsCard({ year, totalKg, carMiles }) {
  // TODO: return the card JSX described above
  return (
    <section className="card totalsCard">
        <p className="smallLabel">Emissions in {year}</p>
        <h2 className="bigNumber">{totalKg.toLocaleString()} kg CO2e</h2>
        <p className="normalText">About the same as an average car driving {carMiles.toLocaleString()} miles</p>
    </section>
  )
}

export default TotalsCard
