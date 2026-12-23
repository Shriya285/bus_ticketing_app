import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import AuthLayout from "../components/AuthLayout";
import { errorMessage } from "../utils";

// Shared passenger account from the seed script, so visitors can look around without signing up.
const GUEST = { email: "user@demo.com", password: "demo123" };

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const justSignedUp = useLocation().state?.signedUp;

  const logIn = async (credentials) => {
    setError("");
    try {
      const { data } = await API.post("/auth/login", credentials);
      for (const key of ["token", "role", "name", "email"]) localStorage.setItem(key, data[key]);
      navigate(data.role === "ADMIN" ? "/admin" : "/user");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const submit = (e) => {
    e.preventDefault();
    logIn({ email, password });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to book your next trip" onSubmit={submit}>
      {justSignedUp && <p className="message success">Account created. Please log in.</p>}
      <label>Email
        <input type="email" required placeholder="Try user@demo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>Password
        <input type="password" required placeholder="Try demo123" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="message error" role="alert">{error}</p>}
      <button className="btn block">Log in</button>
      <button type="button" className="btn ghost block" onClick={() => logIn(GUEST)}>Continue as guest</button>
      <p>New to BusBook? <Link to="/signup">Create an account</Link></p>
    </AuthLayout>
  );
}
