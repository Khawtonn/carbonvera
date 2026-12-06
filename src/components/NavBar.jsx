import { Link } from "react-router-dom"

function NavBar() {
  return (
    <header>
      <p className="brand">CarbonVera</p>
      <nav>
        <Link to="/">Overview</Link>
        <Link to="/shipments">Shipments</Link>
        <Link to="/insights">Insights</Link>
        <Link to="/report">Report</Link>
      </nav>
    </header>
  )
}

export default NavBar