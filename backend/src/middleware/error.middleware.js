const HttpError = require("../utils/httpError");

// Every error in the API leaves in this shape: { error: { message } }
exports.notFound = (req, res, next) => next(new HttpError(404, "Route not found"));

// Express 5 sends errors thrown in async handlers here automatically.
exports.errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);

  let message = err.message;
  if (err.type === "entity.parse.failed") message = "Request body is not valid JSON";
  if (status >= 500) message = "Something went wrong"; // never leak internals

  res.status(status).json({ error: { message } });
};
