const mongoose = require("mongoose");

// Which seats are booked is NOT stored here. It is read from the bookings.
const busSchema = new mongoose.Schema(
  {
    busNumber: { type: String, required: true, unique: true, trim: true },
    busName: { type: String, default: "Standard Bus" },
    source: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    startDateTime: { type: Date, required: true },
    endDateTime: { type: Date, required: true },
    price: { type: Number, required: true },
    totalSeats: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bus", busSchema);
