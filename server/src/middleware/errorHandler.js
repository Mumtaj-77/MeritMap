const mongoose = require('mongoose');
const { ZodError } = require('zod');

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.issues.map(({ path, message, code }) => ({
        path: path.join('.'),
        message,
        code,
      })),
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Invalid value' });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.values(error.errors).map(({ path, message, name }) => ({
        path,
        message,
        code: name,
      })),
    });
  }

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;
  const production = process.env.NODE_ENV === 'production';

  if (status >= 500) {
    console.error(error);
  }

  return res.status(status).json({
    error: status === 500 && production ? 'Internal server error' : error.message,
    ...(!production && status === 500 ? { stack: error.stack } : {}),
  });
}

module.exports = errorHandler;
