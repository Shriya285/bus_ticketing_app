// Entry point on Vercel, where there is no long-running server.
// Locally, src/server.js is used instead.
const app = require("../src/app");
const connectDB = require("../src/config/db");
const Booking = require("../src/models/booking");

let ready; // one connection, shared by all requests this instance handles

module.exports = async (req, res) => {
  try {
    // As in server.js: never take a booking before the unique seat index exists.
    ready ??= connectDB().then(() => Booking.init());
    await ready;
  } catch (err) {
    ready = undefined; // try again on the next request
    console.error("Database connection failed:", err.message);
    return res.status(503).json({ error: { message: "The service is starting. Please try again." } });
  }
  app(req, res);
};
