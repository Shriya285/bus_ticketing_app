const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");
const HttpError = require("../utils/httpError");

module.exports = (req, res, next) => {
  // Expect: "Bearer <token>"
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Please log in");

  try {
    const { userId, role } = jwt.verify(token, jwtSecret);
    req.user = { userId, role };
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again");
  }
  next();
};
