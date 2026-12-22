const HttpError = require("../utils/httpError");

module.exports = (req, res, next) => {
  if (req.user.role !== "ADMIN") throw new HttpError(403, "Admin access required");
  next();
};
