const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { jwtSecret } = require("../config/env");
const HttpError = require("../utils/httpError");

/* SIGNUP: always creates a normal USER, whatever the request says */
exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await User.create({ name, email, password: hashedPassword, role: "USER" });
  } catch (err) {
    // The unique index on email catches duplicates, even simultaneous ones.
    if (err.code === 11000) throw new HttpError(409, "An account with this email already exists");
    throw err;
  }
  res.status(201).json({ message: "User created successfully" });
};

/* LOGIN (USER / ADMIN) */
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  // Same message for both failures, so nobody can discover which emails exist.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }

  const token = jwt.sign({ userId: user._id, role: user.role }, jwtSecret, { expiresIn: "1d" });
  res.json({ token, role: user.role, name: user.name, email: user.email });
};
