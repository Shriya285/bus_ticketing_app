const { port } = require("./config/env");
const app = require("./app");
const connectDB = require("./config/db");
const Booking = require("./models/booking");

async function start() {
  await connectDB();
  // Wait until the unique seat index exists before accepting any booking.
  // If it cannot be built (for example, duplicate seats already stored), stop.
  await Booking.init();
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

start().catch((err) => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
