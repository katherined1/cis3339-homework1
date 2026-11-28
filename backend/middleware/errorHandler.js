const mongoose = require('mongoose');

// Express 5 forwards errors thrown in async route handlers here automatically.
// Every error is turned into a JSON response with a sensible HTTP status code.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }

  // Mongoose schema validation failed (bad ZIP, too-long name, ...)
  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join('. '), details: messages });
  }

  // Invalid ObjectId or wrong data type in a query
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Unique index violation (two requests raced past the duplicate check)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {}).join(', ') || 'record';
    return res.status(409).json({ error: `Duplicate ${field}: that record already exists` });
  }

  // Lost connection to MongoDB mid-request
  if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError') {
    return res.status(503).json({ error: 'Database is unavailable. Please try again shortly.' });
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
