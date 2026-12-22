// The API always sends errors as { error: { message } }.
export const errorMessage = (err) =>
  err.response?.data?.error?.message || "Could not reach the server. Please try again.";

export const formatDateTime = (value) =>
  new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const formatDay = (value) =>
  new Date(value).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

export const formatDuration = (start, end) => {
  const minutes = Math.round((new Date(end) - new Date(start)) / 60000);
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? ` ${rest}m` : ""}`;
};

export const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

// "2026-12-30" in the user's own time zone, to match <input type="date">.
export const dateKey = (value) => {
  const d = new Date(value);
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};

// In a 2 + 2 layout the first and last seat of each row of four are by a window.
export const isWindowSeat = (seatNumber) => seatNumber % 4 === 1 || seatNumber % 4 === 0;
