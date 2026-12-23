# WT2 · A2 — Movie and TV Watchlist on Express (Variant 7)

**Student:** Amanbek Moldir · **Group:** SE-2521 · **Student ID:** 255555 · **Variant:** 7 — Movie and TV Watchlist
**Assignment:** A2 — Express 5 and MVC architecture

The A1 project moved to **Express 5** with **EJS** views. The main resource is a **show**
(movie or series) with create, read, update and delete pages, search, filter, sort and
pagination, read-only JSON endpoints, my own middleware and one error handler.
The A1 binge-time calculator is still here at `/calculator` and `/api/calculate`.
Data is stored in `data/shows.json` (in A3 only the repository changes to PostgreSQL).

## How to run

Requirements: Node.js 22 or newer.

```bash
npm install      # express, ejs (+ supertest for tests)
npm test         # node:test: A1 calculator tests, validator tests, API tests
npm start        # http://localhost:3000
npm run dev      # restarts on file changes (node --watch server.js)
```

`PORT` can be changed: `PORT=4000 npm start` (see `.env.example`).

**Packages:** `express` 5 and `ejs` are the only runtime dependencies. `supertest` is a
dev dependency, only for the tests (bonus).

## The resource: show

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | created by the server (`crypto.randomUUID()`) |
| `title` | string | required, 1–200 characters |
| `type` | enum | `movie` / `series` |
| `year` | integer | 1888–2100 |
| `genres` | array | at least 1, from a fixed list (Action, Drama, Science-Fiction, …) |
| `status` | enum | `plan` / `watching` / `done` / `dropped` |
| `rating` | integer | optional, 1–10 |
| `note` | string | optional, up to 300 characters |
| `createdAt`, `updatedAt` | ISO date | set by the server |

`data/shows.json` has 10 seed records. The note of "Interstellar" contains my name and student ID.

## Pages

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/` | Home: about the domain, links | 200 | — |
| GET | `/shows` | List with search, filter, sort, pagination | 200 | 400 for invalid query values |
| GET | `/shows/new` | Empty form | 200 | — |
| POST | `/shows` | Create | 303 → `/shows/:id?msg=created` | 400 form again with errors and typed values; 409 duplicate |
| GET | `/shows/:id` | Details | 200 | 404 page |
| GET | `/shows/:id/edit` | Filled form | 200 | 404 |
| POST | `/shows/:id` | Update | 303 → `/shows/:id?msg=updated` | 400, 404, 409 |
| POST | `/shows/:id/delete` | Delete (after `confirm()` in the browser) | 303 → `/shows?msg=deleted` | 404 |
| GET | `/calculator` | A1 calculator (GET form) | 200 | 400 form with errors |
| GET | `/about` | Name, student ID, variant, domain | 200 | — |
| any | unknown URL | — | — | 404 page |

### Search, filter, sort, pagination (`/shows` and `/api/shows`)

| Parameter | Allowed values | Default |
|---|---|---|
| `q` | text, up to 100 characters; searches `title` and `note`, case-insensitive | — |
| `status` | `plan`, `watching`, `done`, `dropped` | all |
| `sort` | `title`, `year`, `rating`, `createdAt` | `title` |
| `order` | `asc`, `desc` | `asc` |
| `page`, `limit` | `page` ≥ 1, `limit` 1–50 (only the HTML list is paginated) | 1, 5 |

Any other value, for example `?sort=password` or `?order=up`, returns **400**.
The filter form keeps the chosen values, and the "Previous" / "Next" links keep the filters.

## JSON endpoints (read-only)

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/shows` | 200, JSON array (same `q`, `status`, `sort`, `order`) | 400 `{ "error": "ValidationError", "message", "details" }` |
| GET | `/api/shows/:id` | 200, JSON object | 404 `{ "error": "NotFound", "message": "…" }` |
| GET | `/api/calculate` | 200, A1 result | 400 JSON with all field errors |
| any | unknown `/api/...` | — | 404 JSON |

```bash
curl "http://localhost:3000/api/shows?status=done&sort=rating&order=desc"
curl "http://localhost:3000/api/calculate?episodes=62&episodeLength=47&hoursPerDay=3&startDate=2026-09-12"
```

## Business rule

**A show cannot be in the watchlist twice.** Two shows with the same title (letter case does
not matter), the same type and the same year are a duplicate. The rule is checked in
`services/shows.service.js` (`checkNotDuplicate`) on create and on update (on update the show
itself is skipped). A duplicate throws `ConflictError`, the error handler answers **409 Conflict**
and the form is shown again with the message under the title, for example
*The movie "interstellar" (2014) is already in the watchlist*.

## Structure (MVC + service layer)

```
app.js                     creates and configures the app, exports it (no listen)
server.js                  imports the app and calls listen(PORT)
routes/                    pages.routes.js, shows.routes.js (/shows), api.routes.js (/api), calculator.routes.js (/calculator)
controllers/               shows.controller.js, calculator.controller.js, pages.controller.js  (req, res, services)
services/shows.service.js  search / filter / sort, pagination, business rule  (no req, res, status codes)
models/shows.repository.js reads and writes data/shows.json with fs/promises  (no req, res, validation)
schemas/                   show.schema.js, calculator.schema.js  (plain objects for validate())
middlewares/               logger.js, validate.js, load-show.js (loadItem), not-found.js, error-handler.js
lib/                       calculator.js (A1, unchanged), author.js, errors.js (ValidationError 400, NotFound 404, Conflict 409)
views/                     partials/header + footer, shows/list, shows/show, shows/form, home, about, error, calculator
public/                    css/style.css, js/confirm-delete.js, images/logo.svg
data/shows.json            seed data
tests/                     calculator.test.js (A1), validate.test.js, api.test.js
```

`<items>` from the assignment is `shows` here, and `loadItem` is `loadShow` in `middlewares/load-show.js`.

### Middleware order in `app.js`

parsers (`urlencoded`, `json`) and `static` → `logger` → routers → `notFound` → `errorHandler`.
The error handler has 4 parameters `(err, req, res, next)`, so Express knows it is an error
handler, and it is last, so it gets errors from all routes. Async handlers do not use
try/catch: Express 5 sends a rejected promise to the error handler by itself.

Example of the log:

```
2026-12-18T11:11:18.710Z POST /shows 409 1ms
2026-12-18T11:11:18.717Z POST /shows 303 2ms
```

## Security: escaping

User data is printed only with `<%= %>` (escaped). `<%- %>` is used only for `include()` of the
partials. Test: a show with the title `<script>alert(1)</script>` and the note
`<img src=x onerror=alert(2)>` is shown as text, no alert appears (checked in Chrome).

## Screenshots

| List with filters | Form with errors (400) | Duplicate (409) |
|---|---|---|
| ![List](docs/screenshots/list-filters.png) | ![400](docs/screenshots/form-errors.png) | ![409](docs/screenshots/form-409.png) |

| Details | 404 | `<script>` test |
|---|---|---|
| ![Details](docs/screenshots/details.png) | ![404](docs/screenshots/404.png) | ![XSS](docs/screenshots/xss-test.png) |

More: [home](docs/screenshots/home.png) · [list](docs/screenshots/list.png) ·
[400 for a bad sort](docs/screenshots/400-query.png) · [calculator](docs/screenshots/calculator.png) ·
[XSS in the list](docs/screenshots/xss-list.png) · phone: [list](docs/screenshots/list-mobile.png),
[form](docs/screenshots/form-mobile.png)

## Bonus

- Pagination on the list page (`?page=&limit=`) with "Previous" / "Next" that keep the filters.
- 17 tests with `node:test` and Supertest for the JSON endpoints and the validator
  (plus the 8 calculator tests from A1).
