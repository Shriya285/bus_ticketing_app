const express = require("express");
const cors = require("cors");
const { corsOrigins } = require("./config/env");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const app = express();

app.use(cors({ origin: corsOrigins }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "Backend is running" }));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/buses", require("./routes/bus.routes"));
app.use("/api/bookings", require("./routes/booking.routes"));

// These two must come after all the routes.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
