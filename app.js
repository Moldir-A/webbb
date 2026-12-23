// Express app: parsers/static -> logger -> routes -> 404 -> error handler
const path = require('node:path');
const express = require('express');

const author = require('./lib/author');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const pagesRoutes = require('./routes/pages.routes');
const showsRoutes = require('./routes/shows.routes');
const apiRoutes = require('./routes/api.routes');
const calculatorRoutes = require('./routes/calculator.routes');

const app = express();

// EJS views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Author info for all views
app.locals.author = author;

// Enum lists for forms and filters
app.locals.options = require('./schemas/show.schema');

// 1. Parsers and static
app.use(express.urlencoded({ extended: false, limit: '10kb' })); // forms -> req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 2. Logger
app.use(logger);

// 3. Routes
app.use('/', pagesRoutes);
app.use('/shows', showsRoutes);
app.use('/api', apiRoutes);
app.use('/calculator', calculatorRoutes);

// 4. 404
app.use(notFound);

// 5. Error handler (last, 4 params)
app.use(errorHandler);

module.exports = app;
