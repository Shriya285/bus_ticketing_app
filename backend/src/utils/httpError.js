// An error that knows which HTTP status it should produce.
module.exports = class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
