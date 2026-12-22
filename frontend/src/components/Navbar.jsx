import { NavLink } from "react-router-dom";
import Logo from "./Logo";

export default function Navbar({ overlay }) {
  const isAdmin = localStorage.getItem("role") === "ADMIN";
  const name = localStorage.getItem("name") || "";

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <header className={`navbar ${overlay ? "overlay-bar" : ""}`}>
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
          <span>{name}</span>
          <button className="link" onClick={logout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
