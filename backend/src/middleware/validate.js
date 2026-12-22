const mongoose = require("mongoose");
const HttpError = require("../utils/httpError");

const MAX_SEATS_PER_BOOKING = 6;
const MAX_SEATS_PER_BUS = 60;

// Checking the type also blocks tricks like { "email": { "$ne": null } }.
const text = (value, max = 100) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;
const seat = (value) => Number.isInteger(value) && value >= 1 && value <= MAX_SEATS_PER_BUS;
const id = (value) => typeof value === "string" && mongoose.isValidObjectId(value);
const email = (value) => text(value) && /^\S+@\S+\.\S+$/.test(value);

function check(condition, message) {
  if (!condition) throw new HttpError(400, message);
}

const body = (rules) => (req, res, next) => {
  rules(req.body || {});
  next();
};

exports.signup = body(({ name, email: mail, password }) => {
  check(text(name, 50), "Name is required (up to 50 characters)");
  check(email(mail), "A valid email is required");
  check(text(password, 72) && password.length >= 6, "Password must be 6 to 72 characters");
});

exports.login = body(({ email: mail, password }) => {
  check(email(mail), "A valid email is required");
  check(text(password, 72), "Password is required");
});

exports.createBus = body((b) => {
  check(text(b.busNumber, 20), "Bus number is required");
  check(text(b.source, 50), "Source is required");
  check(text(b.destination, 50), "Destination is required");
  check(Number.isFinite(b.price) && b.price > 0, "Price must be a positive number");
  check(seat(b.totalSeats), `Total seats must be 1 to ${MAX_SEATS_PER_BUS}`);
  const start = Date.parse(b.startDateTime);
  const end = Date.parse(b.endDateTime);
  check(start > Date.now(), "Start time must be in the future");
  check(end > start, "End time must be after start time");
});

exports.bookSeats = body(({ busId, seatNumbers }) => {
  check(id(busId), "A valid busId is required");
  check(
    Array.isArray(seatNumbers) &&
      seatNumbers.length >= 1 &&
      seatNumbers.length <= MAX_SEATS_PER_BOOKING &&
      seatNumbers.every(seat),
    `Choose 1 to ${MAX_SEATS_PER_BOOKING} valid seats`
  );
  // The unique index does not catch a repeat inside one document, so check here.
  check(new Set(seatNumbers).size === seatNumbers.length, "Each seat can only be chosen once");
});

exports.cancelSeat = body(({ seatNumber }) => {
  check(seat(seatNumber), "A valid seatNumber is required");
});

// For ids in the URL, e.g. router.delete("/:id", validId("id"), ...)
exports.validId = (name) => (req, res, next) => {
  check(id(req.params[name]), `Invalid ${name}`);
  next();
};
