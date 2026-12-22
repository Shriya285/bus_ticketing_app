const Bus = require("../models/bus");
const Booking = require("../models/booking");
const HttpError = require("../utils/httpError");

const DUPLICATE_KEY = 11000; // MongoDB's error code for a unique index violation

/* USER: book one or more seats */
exports.bookSeats = async (req, res) => {
  const { busId, seatNumbers } = req.body;

  const bus = await Bus.findById(busId);
  if (!bus) throw new HttpError(404, "Bus not found");
  if (bus.startDateTime <= new Date()) throw new HttpError(400, "This bus has already departed");
  if (seatNumbers.some((n) => n > bus.totalSeats)) throw new HttpError(400, "Seat not found on this bus");

  // No "is it free?" check first. We just insert, and the database decides.
  // One document is written all at once: every seat is booked, or none are.
  try {
    const booking = await Booking.create({ userId: req.user.userId, busId, seats: seatNumbers });
    res.status(201).json(booking);
  } catch (err) {
    if (err.code === DUPLICATE_KEY) {
      throw new HttpError(409, "Sorry, a seat you chose just got booked. Please pick another.");
    }
    throw err;
  }
};

/* USER: view own bookings */
exports.getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ userId: req.user.userId })
    .sort({ createdAt: -1 })
    .populate("busId", "busNumber source destination startDateTime endDateTime price");

  res.json(bookings.filter((b) => b.busId)); // skip bookings of a deleted bus
};

// Called only when a cancel matched nothing, to report the right reason.
async function cancelFailure(bookingId, userId) {
  const booking = await Booking.findById(bookingId);
  if (!booking) return new HttpError(404, "Booking not found");
  if (booking.userId.toString() !== userId) return new HttpError(403, "This is not your booking");
  return new HttpError(404, "That seat is not in this booking");
}

/* USER: cancel one seat */
exports.cancelSeat = async (req, res) => {
  const { seatNumber } = req.body;
  const { userId } = req.user;
  const mine = { _id: req.params.id, userId }; // ownership is part of the query

  // Other seats remain: remove just this one. ("seats.1" means 2 or more seats.)
  const updated = await Booking.updateOne(
    { ...mine, seats: seatNumber, "seats.1": { $exists: true } },
    { $pull: { seats: seatNumber } }
  );
  if (updated.modifiedCount === 0) {
    // It was the only seat: delete the whole booking.
    const deleted = await Booking.deleteOne({ ...mine, seats: [seatNumber] });
    if (deleted.deletedCount === 0) throw await cancelFailure(req.params.id, userId);
  }

  res.json({ message: `Seat ${seatNumber} cancelled` });
};

/* USER: cancel a whole booking */
exports.cancelBooking = async (req, res) => {
  const { userId } = req.user;
  const deleted = await Booking.deleteOne({ _id: req.params.id, userId });
  if (deleted.deletedCount === 0) throw await cancelFailure(req.params.id, userId);

  res.json({ message: "Booking cancelled" });
};

/* ADMIN: bookings for one bus */
exports.getBookingsByBus = async (req, res) => {
  const bookings = await Booking.find({ busId: req.params.busId }).populate("userId", "name email");
  res.json(bookings);
};
