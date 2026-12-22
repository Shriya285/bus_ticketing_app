import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import AuthLayout from "../components/AuthLayout";
import { errorMessage } from "../utils";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const justSignedUp = useLocation().state?.signedUp;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await API.post("/auth/login", { email, password });
      for (const key of ["token", "role", "name", "email"]) localStorage.setItem(key, data[key]);
      navigate(data.role === "ADMIN" ? "/admin" : "/user");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to book your next trip" onSubmit={submit}>
      {justSignedUp && <p className="message success">Account created. Please log in.</p>}
      <label>Email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>Password
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="message error" role="alert">{error}</p>}
      <button className="btn block">Log in</button>
      <p>New to BusBook? <Link to="/signup">Create an account</Link></p>
    </AuthLayout>
  );
}
