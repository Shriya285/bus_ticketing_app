import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import Navbar from "../components/Navbar";
import Journey from "../components/Journey";
import Footer from "../components/Footer";
import ConfirmModal from "../components/ConfirmModal";
import { errorMessage, formatDateTime, formatPrice } from "../utils";

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [tab, setTab] = useState("Upcoming");
  const [target, setTarget] = useState(null); // { booking, seat } (no seat = whole booking)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      API.get("/bookings/my")
        .then((res) => setBookings(res.data))
        .catch((err) => setError(errorMessage(err))),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async () => {
    const { booking, seat } = target;
    setBusy(true);
    setError("");
    try {
      if (seat) await API.delete(`/bookings/${booking._id}/seat`, { data: { seatNumber: seat } });
      else await API.delete(`/bookings/${booking._id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
    setTarget(null);
    setBusy(false);
    load();
  };

  const upcoming = tab === "Upcoming";
  const shown = bookings?.filter((b) => new Date(b.busId.startDateTime) > new Date() === upcoming);

  return (
    <>
      <Navbar />
      <main className="container">
        <div className="row between">
          <h2>My bookings</h2>
          <div className="tabs">
            {["Upcoming", "Past"].map((name) => (
              <button key={name} className={tab === name ? "active" : ""} aria-pressed={tab === name}
                onClick={() => setTab(name)}>
                {name}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="message error">{error}</p>}
        {!bookings && !error && <p className="empty">Loading…</p>}
        {shown?.length === 0 && (
          <p className="empty">
            No {tab.toLowerCase()} trips. {upcoming && <Link to="/user">Search buses</Link>}
          </p>
        )}

        {shown?.map((booking) => (
          <article key={booking._id} className="card ticket">
            <div className="ticket-main">
              <p className="muted">{booking.busId.busNumber}</p>
              <Journey bus={booking.busId} />
              {upcoming && (
                <div className="row">
                  {booking.seats.map((seat) => (
                    <button key={seat} className="chip" onClick={() => setTarget({ booking, seat })}
                      aria-label={`Cancel seat ${seat}`}>
                      Seat {seat} ✕
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="ticket-stub">
              <span className="muted">Seats</span>
              <strong>{booking.seats.join(", ")}</strong>
              <span className="muted">Total fare</span>
              <strong>{formatPrice(booking.busId.price * booking.seats.length)}</strong>
              {upcoming && (
                <button className="btn outline-danger small" onClick={() => setTarget({ booking })}>
                  Cancel booking
                </button>
              )}
            </div>
          </article>
        ))}
      </main>
      <Footer />

      {target && (
        <ConfirmModal title={target.seat ? `Cancel seat ${target.seat}?` : "Cancel entire booking?"}
          confirmLabel="Yes, cancel" danger busy={busy} onConfirm={cancel} onClose={() => setTarget(null)}>
          <p>{target.booking.busId.source} → {target.booking.busId.destination}</p>
          <p>{formatDateTime(target.booking.busId.startDateTime)}</p>
          <p>Seat {target.seat || target.booking.seats.join(", ")}</p>
        </ConfirmModal>
      )}
    </>
  );
}
