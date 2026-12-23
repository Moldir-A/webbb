// Central error handler (4 params)
function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  let message = err.message;
  if (status === 500) {
    console.error(err.stack);
    message = 'Something went wrong on the server. Please try again later.';
  }

  // JSON for the API
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({
      error: status === 500 ? 'ServerError' : err.name,
      message,
      details: err.details,
    });
  }

  // 400/409 on a form: show the form again
  if (err.details && req.method === 'POST') {
    const isEdit = Boolean(res.locals.item);
    return res.status(status).render('shows/form', {
      title: isEdit ? 'Edit show' : 'New show',
      action: req.originalUrl,
      values: req.body,
      errors: err.details,
    });
  }

  // error page
  res.status(status).render('error', {
    title: 'Error ' + status,
    status,
    message,
    details: err.details || null,
  });
}

module.exports = errorHandler;
