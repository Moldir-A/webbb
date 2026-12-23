// Shows controller: pages (render) and API (json) use the same service
const showsService = require('../services/shows.service');

// ?msg= -> flash message
const MESSAGES = {
  created: 'Show created',
  updated: 'Show updated',
  deleted: 'Show deleted',
};

// Pages

// GET /shows
async function list(req, res) {
  const filters = req.valid; // from validate()
  const shows = await showsService.listShows(filters);
  const result = showsService.paginate(shows, filters.page, filters.limit);

  res.render('shows/list', {
    title: 'Watchlist',
    shows: result.items,
    total: result.total,
    page: result.page,
    pages: result.pages,
    filters,
    prevLink: result.page > 1 ? pageLink(filters, result.page - 1) : null,
    nextLink: result.page < result.pages ? pageLink(filters, result.page + 1) : null,
    flash: MESSAGES[req.query.msg],
  });
}

// Page link that keeps the filters
function pageLink(filters, page) {
  const params = new URLSearchParams();
  for (const key of ['q', 'status', 'sort', 'order', 'limit']) {
    if (filters[key] !== undefined) params.set(key, filters[key]);
  }
  params.set('page', page);
  return '/shows?' + params.toString();
}

// GET /shows/new
function newForm(req, res) {
  res.render('shows/form', {
    title: 'New show',
    action: '/shows',
    values: { status: 'plan', genres: [] },
    errors: {},
  });
}

// POST /shows
async function create(req, res) {
  const show = await showsService.createShow(req.valid);
  res.redirect(303, `/shows/${show.id}?msg=created`); // Post/Redirect/Get
}

// GET /shows/:id
function details(req, res) {
  res.render('shows/show', {
    title: req.item.title,
    show: req.item,
    flash: MESSAGES[req.query.msg],
  });
}

// GET /shows/:id/edit
function editForm(req, res) {
  res.render('shows/form', {
    title: 'Edit show',
    action: `/shows/${req.item.id}`,
    values: req.item,
    errors: {},
  });
}

// POST /shows/:id
async function update(req, res) {
  await showsService.updateShow(req.params.id, req.valid);
  res.redirect(303, `/shows/${req.params.id}?msg=updated`);
}

// POST /shows/:id/delete
async function remove(req, res) {
  await showsService.deleteShow(req.params.id);
  res.redirect(303, '/shows?msg=deleted');
}

// API

// GET /api/shows
async function apiList(req, res) {
  const shows = await showsService.listShows(req.valid);
  res.json(shows);
}

// GET /api/shows/:id
function apiDetails(req, res) {
  res.json(req.item);
}

module.exports = { list, newForm, create, details, editForm, update, remove, apiList, apiDetails };
