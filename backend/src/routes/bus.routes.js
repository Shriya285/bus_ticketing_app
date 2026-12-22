const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const admin = require("../middleware/admin.middleware");
const validate = require("../middleware/validate");
const bus = require("../controllers/bus.controller");

router.get("/", bus.getAllBuses);
router.post("/", auth, admin, validate.createBus, bus.createBus);
router.put("/reset/:id", auth, admin, validate.validId("id"), bus.resetBus);
router.delete("/:id", auth, admin, validate.validId("id"), bus.deleteBus);

module.exports = router;
