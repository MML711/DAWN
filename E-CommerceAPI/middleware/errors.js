// One place that turns errors into JSON responses. Every error the API sends
// has the same shape, { message }, so the store and admin can show it.

// Turns an error caught in a route into a response. Mongoose's own errors
// become clear 400/409 messages; anything else is logged here and sent as a
// plain 500, so database internals never reach the browser.
const sendError = (res, err) => {
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path === "_id" ? "id" : err.path}.` });
  }
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => (e.kind === "required" ? `${e.path} is required.` : e.message))
      .join(" ");
    return res.status(400).json({ message });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    return res.status(409).json({ message: `That ${field} is already taken.` });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
};

// For requests that match no route under /api.
const notFound = (req, res) => {
  res.status(404).json({ message: "Not found." });
};

// Express error handler: malformed JSON bodies, and anything passed to next(err).
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON." });
  }
  sendError(res, err);
};

module.exports = { sendError, notFound, errorHandler };
