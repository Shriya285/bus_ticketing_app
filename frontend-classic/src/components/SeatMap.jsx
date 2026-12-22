// Draws the bus: two seats, an aisle, two seats. Used by passengers and admin.
// Without onToggle the map is read-only.
import { isWindowSeat } from "../utils";

const COLUMNS = [1, 2, 4, 5]; // grid column 3 is the aisle

export default function SeatMap({ seats, selected = [], onToggle, passengers = {} }) {
  return (
    <div className="seat-area">
      <div className="legend">
        <span><i className="swatch" /> Available</span>
        {onToggle && <span><i className="swatch selected" /> Selected</span>}
        <span><i className="swatch booked" /> Booked</span>
      </div>

      <div className="deck">
        <div className="deck-front">
          <span>Front · Entry</span>
          <span className="driver">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="2.5" />
              <path d="M3.5 10.5 9.5 12M20.5 10.5 14.5 12M12 14.5V21" />
            </svg>
            Driver
          </span>
        </div>

        <div className="seat-map">
          {seats.map(({ seatNumber, status }, index) => {
            const booked = status === "BOOKED";
            const chosen = selected.includes(seatNumber);
            const state = booked ? "booked" : chosen ? "selected" : "";
            const who = passengers[seatNumber];
            const label = `Seat ${seatNumber}, ${booked ? (who ? `booked by ${who}` : "booked") : "available"}`;

            return (
              <button
                key={seatNumber}
                type="button"
                className={`seat ${state}`}
                style={{ gridColumn: COLUMNS[index % 4] }}
                disabled={Boolean(onToggle) && booked}
                aria-pressed={onToggle ? chosen : undefined}
                aria-label={label}
                title={`${label} (${isWindowSeat(seatNumber) ? "window" : "aisle"})`}
                onClick={() => onToggle?.(seatNumber)}
              >
                {seatNumber}
              </button>
            );
          })}
        </div>
        <div className="deck-rear">Rear</div>
      </div>
    </div>
  );
}
