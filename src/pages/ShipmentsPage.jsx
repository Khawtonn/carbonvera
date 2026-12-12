// (Claude Code, guided mode) Log-in check copied from Khawton's OverviewPage.jsx (Day 14, slide 17).
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth,db } from '../firebase'
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { getDistanceKm, getCo2eKg } from '../utils/apis'
import CsvImport from '../components/CsvImport' // (Claude Code, agentic)


function ShipmentsPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
  const [shipments, setShipments] = useState([])
  const [product, setProduct] = useState("")
  // (Claude Code, guided mode) The other form fields, one state each, same pattern as product
  const [date, setDate] = useState("")
  const [supplier, setSupplier] = useState("")
  const [mode, setMode] = useState("Ground")
  const [weightKg, setWeightKg] = useState("")
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("");
  
  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
      setChecking(false)
    })
    return unsubscribe // Suggested by Claude to stop listening when you leave this page (the slides do not do this)
  }, [])
  
  useEffect(() => {
    async function getShipmentsFromDb() {
      try {
        const q = query(collection(db, "shipments"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const fetchedShipments = querySnapshot.docs.map((shipment) => ({...shipment.data(), id: shipment.id }));
        setShipments(fetchedShipments);
      } catch (e) {
        console.error("Error fetching shipments: ", e);
      }
    }

    if (user) {
      getShipmentsFromDb();
    }
  }, [user]);

  async function addShipment(e) {
    e.preventDefault();
    setFormError("")
    if (user) {
      setSaving(true)
      try {
        const distanceKm = await getDistanceKm(origin, destination)
        const co2eKg = await getCo2eKg(Number(weightKg), distanceKm, mode)
        // (Claude Code, guided mode) The other fields added to the same object.
        const newData = {
          userId: user.uid,
          product: product,
          date: date,
          supplier: supplier,
          mode: mode,
          weightKg: Number(weightKg), // Suggested by Claude: inputs give text, so save the weight as a number for math later
          origin: origin,
          destination: destination,
          distanceKm: distanceKm, // from OpenRouteService (HeiGIT)
          co2eKg: co2eKg, // from Climatiq
          source: "Estimate",
        }
        const shipmentRef = await addDoc(collection(db, "shipments"), newData);
        const newShipment = shipments.concat([{ id: shipmentRef.id, ...newData }]);
        setShipments(newShipment);
        setProduct("");
        setDate("");
        setSupplier("");
        setMode("Ground");
        setWeightKg("");
        setOrigin("");
        setDestination("");
      } catch (e) {
        console.error("Error adding shipment: ", e);
        setFormError("Couldn't calculate CO2e. Check if you entered valid city name(s) and try again.")
      }
      setSaving(false)
    }
  }

  async function deleteShipment(id) {
    try {
      await deleteDoc(doc(db, "shipments", id));
      const remaining = shipments.filter((s) => s.id !== id);
      setShipments(remaining)
    } catch (e) {
      console.error("Error deleting shipment: ", e);
    }
  }

  // Suggested by Claude: show "Loading…" while checking
  if (checking) {
    // (Claude Code, guided mode) <h1> added, same as Khawton's OverviewPage (Day 17, accessibility)
    return <main>
      <h1>Shipments</h1>
      <p>Loading…</p>
      </main>
  } else if (user === null) {
    return <main>
      <h1>Shipments</h1>
      <p>Please <Link to="/login">log in</Link> to see your shipments.</p>
      </main>
  } else {
    return (
      <main>
        <h1>Shipments</h1>
        <form onSubmit={addShipment} className="card shipmentForm">
          <h2 className="cardTitle">Add a shipment</h2>
          {/* (Claude Code, guided mode) Each field is a label + controlled input, same pattern as Product */}
          <div className="field">
            <label htmlFor="date">Date</label>
            <input value={date}
              type="date" id="date" name="date" required
              onChange={(e) => setDate(e.target.value)}/>
          </div>
          <div className="field">
            <label htmlFor="product">Product</label>
            <input value={product}
              type="text" id="product" name="product" required
              onChange={(e) => setProduct(e.target.value)}/>
          </div>
          <div className="field">
            <label htmlFor="supplier">Supplier</label>
            <input value={supplier}
              type="text" id="supplier" name="supplier" required
              onChange={(e) => setSupplier(e.target.value)}/>
          </div>
          <div className="field">
            <label htmlFor="mode">Shipping mode</label>
            <select value={mode}
              id="mode" name="mode"
              onChange={(e) => setMode(e.target.value)}>
              <option>Ground</option>
              <option>Air</option>
              <option>Ocean</option>
              <option>Rail</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input value={weightKg}
              type="number" id="weightKg" name="weightKg" min="0.1" step="0.1" required
              onChange={(e) => setWeightKg(e.target.value)}/>
          </div>
          <div className="field">
            <label htmlFor="origin">From (city)</label>
            <input value={origin}
              type="text" id="origin" name="origin" required
              onChange={(e) => setOrigin(e.target.value)}/>
          </div>
          <div className="field">
            <label htmlFor="destination">To (city)</label>
            <input value={destination}
              type="text" id="destination" name="destination" required
              onChange={(e) => setDestination(e.target.value)}/>
          </div>
          {formError && <p className="formError" role="alert">{formError}</p>}
          <button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Add shipment"}
          </button>
        </form>

        {/* (Claude Code, agentic) CSV import; new shipments are added to the table below */}
        <CsvImport user={user} onImported={(saved) => setShipments((current) => current.concat(saved))} />

        {/* (Claude Code, guided mode) The list of shipments, using the same table as RecentShipments.jsx */}
        <section className="card">
          <h2 className="cardTitle">Your shipments</h2>
          {shipments.length === 0 ? (
            <p className="normalText">No shipments yet. Add your first one above.</p>
          ) : (
            <div className="tableScroll" tabIndex={0} role="region" aria-label="Your shipments (table)">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Product</th>
                    <th scope="col">Supplier</th>
                    <th scope="col">Mode</th>
                    <th scope="col">Weight</th>
                    <th scope="col">Route</th>
                    <th scope="col">CO2e</th>
                    <th scope="col">Data source</th>
                    {/* Suggested by Claude: WAVE flagged an empty header; the text is hidden on screen but read by screen readers */}
                    <th scope="col"><span className="visuallyHidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {/* (Claude Code, agentic) changed: newest shipments first */}
                  {[...shipments].sort((a, b) => (b.date || '').localeCompare(a.date || '')).map((s) => (
                    <tr key={s.id}>
                      <td>{s.date}</td>
                      <td>{s.product}</td>
                      <td>{s.supplier}</td>
                      {/* (Claude Code, agentic) changed: mode and source shown as chips */}
                      <td><span className={`modeChip mode${s.mode}`}>{s.mode}</span></td>
                      <td>{s.weightKg} kg</td>
                      <td>{s.origin} → {s.destination}</td>
                      <td>{s.co2eKg == null ? "Pending" : `${s.co2eKg.toFixed(1)} kg`}</td>
                      <td><span className="sourceChip">{s.source}</span></td>
                      {/* Suggested by Claude: every row's button says "Delete", so aria-label tells screen reader users WHICH shipment (Day 17, Perceivable) */}
                      <td><button type="button" className="dangerButton" onClick={() => deleteShipment(s.id)} aria-label={`Delete ${s.product} shipment from ${s.date}`}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    )
  }
}

export default ShipmentsPage
