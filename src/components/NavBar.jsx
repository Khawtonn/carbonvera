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
        <p className="brand">CarbonVera</p>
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
