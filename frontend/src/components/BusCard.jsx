import { useState } from "react";
import API from "../api/api";
import SeatMap from "./SeatMap";
import Journey from "./Journey";
import FareSummary from "./FareSummary";
import ConfirmModal from "./ConfirmModal";
import { errorMessage, formatDateTime, formatPrice, isWindowSeat } from "../utils";

const MAX_SEATS = 6; // the server enforces this too

export default function BusCard({ bus, open, onToggle, onChange }) {
  const [selected, setSelected] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const available = bus.seats.filter((s) => s.status === "AVAILABLE").length;
  const windows = bus.seats.filter((s) => s.status === "AVAILABLE" && isWindowSeat(s.seatNumber)).length;
  const seatList = [...selected].sort((a, b) => a - b).join(", ");
  const total = formatPrice(selected.length * bus.price);

  const toggle = (seat) => {
    setMessage(null);
    if (selected.includes(seat)) setSelected(selected.filter((s) => s !== seat));
    else if (selected.length < MAX_SEATS) setSelected([...selected, seat]);
    else setMessage({ type: "error", text: `You can book up to ${MAX_SEATS} seats at once` });
  };

  const book = async () => {
    setBusy(true);
    try {
      await API.post("/bookings", { busId: bus._id, seatNumbers: selected });
      setMessage({ type: "success", text: `Booked seat ${seatList}. Find your ticket under My bookings.` });
    } catch (err) {
      // For a 409, someone else got there first.
      setMessage({ type: "error", text: errorMessage(err) });
    }
    setSelected([]);
    setConfirming(false);
    setBusy(false);
    onChange(); // reload, so newly taken seats show as booked
  };

  return (
    <article className={`bus ${open ? "open" : ""}`}>
      <div className="bus-summary">
        <Journey bus={bus} />
        <div className="bus-meta">
          <strong>{bus.busName}</strong>
          <span className="muted">{bus.busNumber}</span>
        </div>
        <div className="bus-meta">
          <strong className={available <= 5 ? "few" : ""}>{available ? `${available} seats left` : "Sold out"}</strong>
          <span className="muted">{windows} by the window</span>
        </div>
        <span className="price">{formatPrice(bus.price)}</span>
        <button className={`btn ${open ? "ghost" : ""}`} onClick={onToggle} disabled={!available && !open}>
          {open ? "Close" : "Select seats"}
        </button>
      </div>

      {message && <p className={`message ${message.type}`} role="status">{message.text}</p>}

      {open && (
        <div className="reveal">
          <div className="picker">
            <SeatMap seats={bus.seats} selected={selected} onToggle={toggle} />
            <FareSummary bus={bus} selected={selected} max={MAX_SEATS}
              onRemove={toggle} onBook={() => setConfirming(true)} />
          </div>
        </div>
      )}

      {confirming && (
        <ConfirmModal title="Confirm booking" confirmLabel={`Confirm ${total}`} busy={busy}
          onConfirm={book} onClose={() => setConfirming(false)}>
          <p>{bus.source} → {bus.destination}</p>
          <p>{formatDateTime(bus.startDateTime)}</p>
          <p>Seat {seatList}</p>
        </ConfirmModal>
      )}
    </article>
  );
}
