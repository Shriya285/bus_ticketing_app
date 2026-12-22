// Creates the demo logins and demo buses. Safe to run again: it updates, not duplicates.
// Usage: npm run seed
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const User = require("../src/models/user");
const Bus = require("../src/models/bus");

const users = [
  { name: "Demo Admin", email: "admin@demo.com", role: "ADMIN", password: process.env.SEED_ADMIN_PASSWORD || "demo123" },
  { name: "Demo User", email: "user@demo.com", role: "USER", password: "demo123" },
];

const buses = [
  { busNumber: "TS09-1234", busName: "Night Rider Sleeper", source: "Hyderabad", destination: "Bengaluru", days: 7, at: [21, 0], hours: 10, price: 1200 },
  { busNumber: "TS10-4455", busName: "Morning Express", source: "Hyderabad", destination: "Bengaluru", days: 7, at: [7, 30], hours: 9.5, price: 950 },
  { busNumber: "KA05-2210", busName: "Night Rider Sleeper", source: "Bengaluru", destination: "Hyderabad", days: 8, at: [22, 15], hours: 10, price: 1150 },
  { busNumber: "KA01-5678", busName: "City Link", source: "Bengaluru", destination: "Chennai", days: 8, at: [6, 30], hours: 6, price: 700 },
  { busNumber: "AP16-9012", busName: "Highway Express", source: "Vijayawada", destination: "Hyderabad", days: 9, at: [14, 0], hours: 5, price: 550 },
];

async function seed() {
  await connectDB();

  for (const { password, ...user } of users) {
    const hashed = await bcrypt.hash(password, 10);
    await User.updateOne({ email: user.email }, { ...user, password: hashed }, { upsert: true });
  }

  for (const { days, at, hours, ...bus } of buses) {
    const startDateTime = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    startDateTime.setHours(...at, 0, 0);
    const endDateTime = new Date(startDateTime.getTime() + hours * 60 * 60 * 1000);
    await Bus.updateOne(
      { busNumber: bus.busNumber },
      { ...bus, startDateTime, endDateTime, totalSeats: 32 },
      { upsert: true }
    );
  }

  console.log("Demo data ready");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
