// Shows service: business logic, no req/res
const crypto = require('node:crypto');
const showsRepository = require('../models/shows.repository');
const { NotFoundError, ConflictError } = require('../lib/errors');

// filters = { q, status, sort, order }
async function listShows(filters) {
  let shows = await showsRepository.findAll();

  // search, case-insensitive
  if (filters.q) {
    const q = filters.q.toLowerCase();
    shows = shows.filter((show) =>
      show.title.toLowerCase().includes(q) || show.note.toLowerCase().includes(q));
  }

  // filter
  if (filters.status) {
    shows = shows.filter((show) => show.status === filters.status);
  }

  // sort
  const field = filters.sort || 'title';
  const direction = filters.order === 'desc' ? -1 : 1;
  shows.sort((a, b) => compareValues(a[field], b[field]) * direction);

  return shows;
}

function compareValues(a, b) {
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b, 'en', { sensitivity: 'base' }); // ignore case
  }
  return (a ?? 0) - (b ?? 0); // no rating = 0
}

// One page of the list
function paginate(list, page, limit) {
  const pages = Math.max(1, Math.ceil(list.length / limit));
  const start = (page - 1) * limit;
  return { items: list.slice(start, start + limit), page, pages, total: list.length };
}

async function getShow(id) {
  return showsRepository.findById(id);
}

// Rule: no duplicate title + type + year -> 409
async function checkNotDuplicate(data, exceptId) {
  const shows = await showsRepository.findAll();
  const duplicate = shows.find((show) =>
    show.id !== exceptId &&
    show.title.toLowerCase() === data.title.toLowerCase() &&
    show.type === data.type &&
    show.year === data.year);

  if (duplicate) {
    const message = `The ${data.type} "${data.title}" (${data.year}) is already in the watchlist`;
    throw new ConflictError(message, { title: message });
  }
}

async function createShow(data) {
  await checkNotDuplicate(data, null);

  const now = new Date().toISOString();
  const show = {
    id: crypto.randomUUID(),
    title: data.title,
    type: data.type,
    year: data.year,
    genres: data.genres,
    status: data.status,
    rating: data.rating ?? null, // optional
    note: data.note ?? '',
    createdAt: now,
    updatedAt: now,
  };
  return showsRepository.insert(show);
}

async function updateShow(id, data) {
  const old = await showsRepository.findById(id);
  if (!old) throw new NotFoundError(`Show with id "${id}" was not found`);

  await checkNotDuplicate(data, id);

  const show = {
    ...old,
    title: data.title,
    type: data.type,
    year: data.year,
    genres: data.genres,
    status: data.status,
    rating: data.rating ?? null,
    note: data.note ?? '',
    updatedAt: new Date().toISOString(),
  };
  return showsRepository.update(id, show);
}

async function deleteShow(id) {
  const deleted = await showsRepository.remove(id);
  if (!deleted) throw new NotFoundError(`Show with id "${id}" was not found`);
}

module.exports = { listShows, paginate, getShow, createShow, updateShow, deleteShow };
