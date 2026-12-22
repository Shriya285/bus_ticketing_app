import { useState } from "react";
import API from "../api/api";
import { errorMessage } from "../utils";

const EMPTY = {
  busNumber: "", source: "", destination: "", price: "",
  totalSeats: "", startDateTime: "", endDateTime: "",
};

const FIELDS = [
  ["busNumber", "Bus number"],
  ["source", "From"],
  ["destination", "To"],
  ["price", "Price (₹)", { type: "number", min: 1 }],
  ["totalSeats", "Total seats", { type: "number", min: 1, max: 60 }],
  ["startDateTime", "Departure", { type: "datetime-local" }],
  ["endDateTime", "Arrival", { type: "datetime-local" }],
];

export default function CreateBusForm({ onBusCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/buses", {
        ...form,
        price: Number(form.price),
        totalSeats: Number(form.totalSeats),
        // The browser gives local time; send it with its time zone applied.
        startDateTime: new Date(form.startDateTime).toISOString(),
        endDateTime: new Date(form.endDateTime).toISOString(),
      });
      setForm(EMPTY);
      setMessage({ type: "success", text: "Bus created" });
      onBusCreated();
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    }
  };

  return (
    <form onSubmit={submit} className="card">
      <h3>Create a bus</h3>
      <div className="form-grid">
        {FIELDS.map(([name, label, props]) => (
          <label key={name}>
            {label}
            <input {...props} required value={form[name]}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </label>
        ))}
      </div>
      {message && <p className={`message ${message.type}`} role="status">{message.text}</p>}
      <button className="btn">Create bus</button>
    </form>
  );
}
