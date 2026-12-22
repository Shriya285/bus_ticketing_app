import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import AuthLayout from "../components/AuthLayout";
import { errorMessage } from "../utils";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await API.post("/auth/signup", form);
      navigate("/", { state: { signedUp: true } });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute" onSubmit={submit}>
      <label>Full name
        <input name="name" required maxLength={50} value={form.name} onChange={update} />
      </label>
      <label>Email
        <input name="email" type="email" required value={form.email} onChange={update} />
      </label>
      <label>Password (at least 6 characters)
        <input name="password" type="password" required minLength={6} maxLength={72}
          value={form.password} onChange={update} />
      </label>
      {error && <p className="message error" role="alert">{error}</p>}
      <button className="btn block">Sign up</button>
      <p>Already have an account? <Link to="/">Log in</Link></p>
    </AuthLayout>
  );
}
