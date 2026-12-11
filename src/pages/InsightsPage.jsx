// (Claude Code) Log-in check copied from Khawton's OverviewPage.jsx (Day 14, slide 17).
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

function InsightsPage() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true) // Suggested by Claude: true until Firebase says who is logged in, so "Please log in" does not flash on refresh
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

  // Suggested by Claude: show "Loading…" while checking, then the slide's log-in check (Day 14, slide 17)
  if (checking) {
    return <main><p>Loading…</p></main>
  } else if (user === null) {
    return <main><p>Please <Link to="/login">log in</Link> to see your insights.</p></main>
  } else {
    return (
      <main>
        <h1>Insights</h1>
        <p>Charts and breakdowns by shipping mode, supplier, and month will go here.</p>
      </main>
    )
  }
}

export default InsightsPage
