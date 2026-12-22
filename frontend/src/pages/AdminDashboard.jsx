import { useCallback, useEffect, useState } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar";
import CreateBusForm from "../components/CreateBusForm";
import SeatMap from "../components/SeatMap";
import ConfirmModal from "../components/ConfirmModal";
import { errorMessage, formatDateTime, formatPrice } from "../utils";

export default function AdminDashboard() {
  const [buses, setBuses] = useState([]);
  const [open, setOpen] = useState(null); // { busId, bookings }
  const [pending, setPending] = useState(null); // { bus, action: "reset" | "delete" }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      API.get("/buses")
        .then((res) => setBuses(res.data))
        .catch((err) => setError(errorMessage(err))),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const showBookings = async (busId) => {
    setError("");
    try {
      const res = await API.get(`/bookings/bus/${busId}`);
      setOpen({ busId, bookings: res.data });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const runPending = async () => {
    const { bus, action } = pending;
    setBusy(true);
    setError("");
    try {
      if (action === "reset") await API.put(`/buses/reset/${bus._id}`);
      else await API.delete(`/buses/${bus._id}`);
      setOpen(null);
    } catch (err) {
      setError(errorMessage(err));
    }
    setPending(null);
    setBusy(false);
    load();
  };

  const bookedCount = (bus) => bus.seats.filter((s) => s.status === "BOOKED").length;
  const sold = buses.reduce((sum, bus) => sum + bookedCount(bus), 0);
  const capacity = buses.reduce((sum, bus) => sum + bus.seats.length, 0);
  const stats = [
    ["Buses", buses.length],
    ["Seats booked", `${sold} / ${capacity}`],
    ["Booked fare value", formatPrice(buses.reduce((sum, bus) => sum + bookedCount(bus) * bus.price, 0))],
  ];

  return (
    <>
      <Navbar />
      <main className="container admin">
        <h1>Admin dashboard</h1>
        <div className="stats">
          {stats.map(([label, value]) => (
            <div key={label} className="card">
              <span className="muted">{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <CreateBusForm onBusCreated={load} />
        {error && <p className="message error">{error}</p>}

        <h2>All buses</h2>
        {buses.length === 0 && <p className="muted">No buses yet.</p>}
        {buses.map((bus) => {
          const booked = bookedCount(bus);
          const bookings = open?.busId === bus._id ? open.bookings : null;
          const passengers = {};
          bookings?.forEach((b) => b.seats.forEach((n) => (passengers[n] = b.userId?.name)));

          return (
            <article key={bus._id} className="card">
              <div className="row between">
                <div>
                  <h3>{bus.source} → {bus.destination}</h3>
                  <p className="muted">{bus.busNumber} · {formatDateTime(bus.startDateTime)}</p>
                  <p>{booked} / {bus.seats.length} seats booked</p>
                  <progress value={booked} max={bus.seats.length} />
                </div>
                <span className="price">{formatPrice(bus.price)}</span>
              </div>
              <div className="row">
                <button className="btn ghost" onClick={() => (bookings ? setOpen(null) : showBookings(bus._id))}>
                  {bookings ? "Hide bookings" : "View bookings"}
                </button>
                <button className="btn ghost" onClick={() => setPending({ bus, action: "reset" })}>Reset</button>
                <button className="btn outline-danger" onClick={() => setPending({ bus, action: "delete" })}>Delete</button>
              </div>

              {bookings && (
                <>
                  {bookings.length === 0 && <p className="muted">No bookings for this bus.</p>}
                  <ul className="passengers">
                    {bookings.map((b) => (
                      <li key={b._id}>Seat {b.seats.join(", ")}: {b.userId?.name} ({b.userId?.email})</li>
                    ))}
                  </ul>
                  <SeatMap seats={bus.seats} passengers={passengers} />
                </>
              )}
            </article>
          );
        })}
      </main>

      {pending && (
        <ConfirmModal title={pending.action === "reset" ? "Reset bus?" : "Delete bus?"}
          confirmLabel={pending.action === "reset" ? "Reset" : "Delete"} danger busy={busy}
          onConfirm={runPending} onClose={() => setPending(null)}>
          <p>{pending.bus.busNumber}: {pending.bus.source} → {pending.bus.destination}</p>
          <p>This cancels all bookings for this bus{pending.action === "delete" && " and removes it"}.</p>
        </ConfirmModal>
      )}
    </>
  );
}
