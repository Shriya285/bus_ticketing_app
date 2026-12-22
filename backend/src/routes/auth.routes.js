const router = require("express").Router();
const validate = require("../middleware/validate");
const { signup, login } = require("../controllers/auth.controller");

router.post("/signup", validate.signup, signup);
router.post("/login", validate.login, login);

module.exports = router;
