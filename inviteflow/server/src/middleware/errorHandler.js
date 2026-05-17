const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(err.message || err);

  if (err.name === 'ValidationError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Validation error', errors: err.errors });
  }

  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return res.status(409).json({ success: false, message: `A record with this ${field} already exists` });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, message: 'Record not found' });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
