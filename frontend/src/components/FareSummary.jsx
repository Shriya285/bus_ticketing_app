import { formatDay, formatPrice, formatTime, isWindowSeat } from "../utils";

// The booking card beside the seat map.
export default function FareSummary({ bus, selected, max, onRemove, onBook }) {
  const count = selected.length;
  const stop = (time, city) => (
    <li>
      <strong>{formatTime(time)}</strong>
      <span>{city}</span>
      <small>{formatDay(time)}</small>
    </li>
  );

  return (
    <aside className="fare">
      <h4>Your trip</h4>
      <ol className="timeline">
        {stop(bus.startDateTime, bus.source)}
        {stop(bus.endDateTime, bus.destination)}
      </ol>

      <div className="fare-block">
        <span className="label">Seats ({count}/{max})</span>
        {count ? (
          <div className="row">
            {[...selected].sort((a, b) => a - b).map((seat) => (
              <button key={seat} type="button" className="seat-chip" onClick={() => onRemove(seat)}
                aria-label={`Remove seat ${seat}`}>
                <b>{seat}</b> {isWindowSeat(seat) ? "Window" : "Aisle"} ✕
              </button>
            ))}
          </div>
        ) : (
          <p className="muted">Tap a seat on the map to add it.</p>
        )}
      </div>

      <dl className="fare-block">
        <div><dt>Fare per seat</dt><dd>{formatPrice(bus.price)}</dd></div>
        <div><dt>Seats</dt><dd>× {count}</dd></div>
        <div className="total"><dt>Total</dt><dd>{formatPrice(count * bus.price)}</dd></div>
      </dl>

      {/* On phones this strip is fixed to the bottom of the screen. */}
      <div className="fare-cta">
        <span className="cta-total">{formatPrice(count * bus.price)}</span>
        <button className="btn block large" disabled={!count} onClick={onBook}>
          {count ? `Book ${count} ${count === 1 ? "seat" : "seats"}` : "Book seats"}
        </button>
      </div>
    </aside>
  );
}
