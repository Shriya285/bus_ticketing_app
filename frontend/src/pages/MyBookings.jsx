import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ConfirmModal from "../components/ConfirmModal";
import { errorMessage, formatDateTime, formatDay, formatDuration, formatPrice, formatTime } from "../utils";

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
          <h1>My bookings</h1>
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
          <article key={booking._id} className="pass">
            <div className="pass-main">
              <header>
                <span className="logo">BusBook</span>
                <span>Boarding pass</span>
              </header>
              <div className="pass-route">
                <div>
                  <h2>{booking.busId.source}</h2>
                  <span>{formatTime(booking.busId.startDateTime)}</span>
                </div>
                <div className="track">
                  <span>{formatDuration(booking.busId.startDateTime, booking.busId.endDateTime)}</span>
                </div>
                <div>
                  <h2>{booking.busId.destination}</h2>
                  <span>{formatTime(booking.busId.endDateTime)}</span>
                </div>
              </div>
              <dl>
                <div><dt>Passenger</dt><dd>{localStorage.getItem("name")}</dd></div>
                <div><dt>Date</dt><dd>{formatDay(booking.busId.startDateTime)}</dd></div>
                <div><dt>Bus</dt><dd>{booking.busId.busNumber}</dd></div>
              </dl>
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
            <div className="pass-stub">
              <dl>
                <div><dt>{booking.seats.length === 1 ? "Seat" : "Seats"}</dt><dd className="big">{booking.seats.join(", ")}</dd></div>
                {/* The last six characters of the real booking id. */}
                <div><dt>Reference</dt><dd>{booking._id.slice(-6).toUpperCase()}</dd></div>
                <div><dt>Fare</dt><dd>{formatPrice(booking.busId.price * booking.seats.length)}</dd></div>
              </dl>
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
