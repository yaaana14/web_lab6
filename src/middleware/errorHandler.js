const { ApiError } = require('../errors');

function notFound(req, res) {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Route not found' });
}

// Middleware для помилок має рівно 4 аргументи
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ code: err.code, message: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 'INVALID_JSON', message: 'Malformed JSON body' });
  }
  console.error(err);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
}

module.exports = { notFound, errorHandler };