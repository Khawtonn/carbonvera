// (Claude Code) Switched Link -> NavLink so the current page's tab is highlighted.
// NavLink adds class="active" and aria-current="page" to the link for the page you are on.
import { NavLink } from "react-router-dom"

function NavBar() {
  return (
    <header>
      <p className="brand">CarbonVera</p>
      <nav>
        <NavLink to="/" end>Overview</NavLink>
        <NavLink to="/shipments">Shipments</NavLink>
        <NavLink to="/insights">Insights</NavLink>
        <NavLink to="/report">Report</NavLink>
      </nav>
    </header>
  )
}

export default NavBar
