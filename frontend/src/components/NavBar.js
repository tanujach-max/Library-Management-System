import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <h2>Library Management System</h2>
      <div>
        <Link to="/Login">Login</Link>
        <Link to="/Signup">Signup</Link>
      </div>
    </nav>
  );
}

export default Navbar;