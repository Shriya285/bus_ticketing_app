import { NavLink } from "react-router-dom";
import Logo from "./Logo";

export default function Navbar() {
  const isAdmin = localStorage.getItem("role") === "ADMIN";
  const name = localStorage.getItem("name") || "";

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Logo />
        <nav>
          {isAdmin ? (
            <NavLink to="/admin">Dashboard</NavLink>
          ) : (
            <>
              <NavLink to="/user">Search buses</NavLink>
              <NavLink to="/my-bookings">My bookings</NavLink>
            </>
          )}
        </nav>
        <div className="account">
          <span className="avatar" title={name}>{name.charAt(0).toUpperCase()}</span>
          <button className="btn ghost small" onClick={logout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
