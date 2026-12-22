const Bus = require("../models/bus");
const Booking = require("../models/booking");
const HttpError = require("../utils/httpError");

// Builds the seat list the frontend draws, from the bus size and its bookings.
function withSeats(bus, booked) {
  const seats = Array.from({ length: bus.totalSeats }, (_, i) => ({
    seatNumber: i + 1,
    status: booked.has(i + 1) ? "BOOKED" : "AVAILABLE",
  }));
  return { ...bus.toObject(), seats };
}

/* PUBLIC: all buses with seat availability */
exports.getAllBuses = async (req, res) => {
  const buses = await Bus.find().sort({ startDateTime: 1 });
  const bookings = await Booking.find({}, "busId seats"); // no passenger details

  const bookedByBus = new Map(buses.map((b) => [b.id, new Set()]));
  for (const booking of bookings) {
    const set = bookedByBus.get(booking.busId.toString());
    if (set) booking.seats.forEach((n) => set.add(n));
  }

  res.json(buses.map((b) => withSeats(b, bookedByBus.get(b.id))));
};

/* ADMIN: create a bus */
exports.createBus = async (req, res) => {
  const { busNumber, source, destination, startDateTime, endDateTime, price, totalSeats } = req.body;
  try {
    const bus = await Bus.create({
      busNumber, source, destination, startDateTime, endDateTime, price, totalSeats,
    });
    res.status(201).json(withSeats(bus, new Set()));
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, "That bus number already exists");
    throw err;
  }
};

/* ADMIN: free every seat by removing the bus's bookings */
exports.resetBus = async (req, res) => {
  if (!(await Bus.exists({ _id: req.params.id }))) throw new HttpError(404, "Bus not found");
  await Booking.deleteMany({ busId: req.params.id });
  res.json({ message: "Bus reset successful" });
};

/* ADMIN: delete a bus and its bookings */
exports.deleteBus = async (req, res) => {
  // Bus first, so no new booking can start for it while we clean up.
  const bus = await Bus.findByIdAndDelete(req.params.id);
  if (!bus) throw new HttpError(404, "Bus not found");
  await Booking.deleteMany({ busId: req.params.id });
  res.json({ message: "Bus deleted successfully" });
};
