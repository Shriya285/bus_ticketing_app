const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const admin = require("../middleware/admin.middleware");
const validate = require("../middleware/validate");
const booking = require("../controllers/booking.controller");

router.post("/", auth, validate.bookSeats, booking.bookSeats);
router.get("/my", auth, booking.getMyBookings);
router.delete("/:id/seat", auth, validate.validId("id"), validate.cancelSeat, booking.cancelSeat);
router.delete("/:id", auth, validate.validId("id"), booking.cancelBooking);
router.get("/bus/:busId", auth, admin, validate.validId("busId"), booking.getBookingsByBus);

module.exports = router;
