const mongoose = require("mongoose");

// One document per booking. A seat is taken if, and only if, a booking lists it.
const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    busId: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    seats: { type: [Number], required: true },
  },
  { timestamps: true }
);

// THE double-booking protection. MongoDB makes one index entry per seat in the
// array, so two bookings can never hold the same seat on the same bus.
// (A bus document is one dated trip, so busId also covers the travel date.)
bookingSchema.index({ busId: 1, seats: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);
