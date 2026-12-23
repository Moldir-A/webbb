// loadItem: finds the show by :id or 404
const showsService = require('../services/shows.service');
const { NotFoundError } = require('../lib/errors');

async function loadShow(req, res, next) {
  const show = await showsService.getShow(req.params.id);

  if (!show) {
    throw new NotFoundError(`Show with id "${req.params.id}" was not found`);
  }

  req.item = show;
  res.locals.item = show;
  next();
}

module.exports = loadShow;
