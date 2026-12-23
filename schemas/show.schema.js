// Schemas for validate()
const TYPES = ['movie', 'series'];
const STATUSES = ['plan', 'watching', 'done', 'dropped'];
const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama',
  'Fantasy', 'History', 'Horror', 'Mystery', 'Romance', 'Science-Fiction', 'Thriller',
];
const SORT_FIELDS = ['title', 'year', 'rating', 'createdAt'];

// Show fields (create and update)
const showSchema = {
  title: { type: 'string', required: true, min: 1, max: 200, label: 'Title' },
  type: { type: 'enum', required: true, values: TYPES, label: 'Type' },
  year: { type: 'integer', required: true, min: 1888, max: 2100, label: 'Year' },
  genres: { type: 'array', required: true, min: 1, values: GENRES, label: 'Genres' },
  status: { type: 'enum', required: true, values: STATUSES, label: 'Status' },
  rating: { type: 'integer', min: 1, max: 10, label: 'Rating' }, // optional
  note: { type: 'string', max: 300, label: 'Note' }, // optional
};

// List query
const listQuerySchema = {
  q: { type: 'string', max: 100, label: 'Search' },
  status: { type: 'enum', values: STATUSES, label: 'Status' },
  sort: { type: 'enum', values: SORT_FIELDS, default: 'title', label: 'Sort' },
  order: { type: 'enum', values: ['asc', 'desc'], default: 'asc', label: 'Order' },
  page: { type: 'integer', min: 1, default: 1, label: 'Page' },
  limit: { type: 'integer', min: 1, max: 50, default: 5, label: 'Limit' },
};

module.exports = { showSchema, listQuerySchema, TYPES, STATUSES, GENRES, SORT_FIELDS };
