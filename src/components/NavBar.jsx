// (Claude Code, guided mode) Log-in check copied from OverviewPage.jsx (Day 14, slide 17) and a Sign out button (Day 14, slide 18).
// Suggested by Claude to highlight the current page's tab: NavLink (not in the slides) works like Link,
// but adds class="active" and aria-current="page" to the link for the page you are on.
import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from "react-router-dom"
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase'

function NavBar() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()
  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
    })
    return unsubscribe // Suggested by Claude to stop listening when the nav bar closes (the slides do not do this)
  }, [])

  function signOutUser() {
    signOut(auth).then(() => {
      navigate("/login") // Suggested by Claude: the slide leaves this empty; this sends the user back to Log in
    }).catch((error) => {
      console.error(error);
    });
  }

  return (
    <header>
      <div className="brandBar">
        {/* (Claude Code, agentic) changed: leaf icon added to the brand (decorative, so hidden from screen readers) */}
        <p className="brand">
          <svg className="brandIcon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {/* Lucide "leaf" icon (ISC license) */}
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
          CarbonVera
        </p>
        {/* Suggested by Claude to show who is logged in, next to the Sign out button */}
        {user && (
          <p className="account">
            <span className="accountEmail">{user.email}</span>
            <button type="button" onClick={signOutUser}>Sign out</button>
          </p>
        )}
      </div>
      {/* Suggested by Claude to hide the tabs when nobody is logged in */}
      {user && (
        <nav>
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/shipments">Shipments</NavLink>
          <NavLink to="/insights">Insights</NavLink>
          <NavLink to="/report">Report</NavLink>
        </nav>
      )}
    </header>
  )
}

export default NavBar
