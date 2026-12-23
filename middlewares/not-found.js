// 404: page or JSON for /api
function notFound(req, res) {
  const message = `Nothing found at ${req.originalUrl}`;

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ error: 'NotFound', message });
  }
  res.status(404).render('error', { title: 'Not found', status: 404, message, details: null });
}

module.exports = notFound;
