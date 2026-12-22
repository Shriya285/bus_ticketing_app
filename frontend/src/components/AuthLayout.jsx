import Logo from "./Logo";

// Shared frame for the login and signup pages.
export default function AuthLayout({ title, subtitle, onSubmit, children }) {
  return (
    <main className="auth">
      <section className="auth-art">
        <Logo />
        <div>
          <h1>Your seat is waiting.</h1>
          <p>Search a route, pick the exact seat you want and manage your trips in one place.</p>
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
