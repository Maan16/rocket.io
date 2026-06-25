const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.stack || err.message);

  // Prisma errors
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'A record with this information already exists.' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found.' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token.' });
  }

  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : 'An internal server error occurred.';

  res.status(status).json({ error: message });
};

module.exports = { errorHandler };
