import { formatDay, formatDuration, formatTime } from "../utils";

// Departure ── duration ── arrival, used on search results and tickets.
export default function Journey({ bus }) {
  const stop = (time, city) => (
    <div className="stop">
      <strong>{formatTime(time)}</strong>
      <span>{city}</span>
      <small>{formatDay(time)}</small>
    </div>
  );

  return (
    <div className="journey">
      {stop(bus.startDateTime, bus.source)}
      <div className="track"><span>{formatDuration(bus.startDateTime, bus.endDateTime)}</span></div>
      {stop(bus.endDateTime, bus.destination)}
    </div>
  );
}
