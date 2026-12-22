import Logo from "./Logo";
import BusArt from "./BusArt";

// Shared frame for the login and signup pages.
export default function AuthLayout({ title, subtitle, onSubmit, children }) {
  return (
    <main className="auth">
      <section className="auth-art">
        <Logo />
        <BusArt />
        <div>
          <h1>Your seat is waiting.</h1>
          <p>Search a route, pick the exact seat you want and manage your trips in one place.</p>
          <ul>
            <li>Choose seats on a live seat map</li>
            <li>A seat is never sold twice</li>
            <li>Cancel one seat or the whole booking</li>
          </ul>
        </div>
      </section>
      <section className="auth-form">
        <form onSubmit={onSubmit}>
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
        </form>
      </section>
    </main>
  );
}
