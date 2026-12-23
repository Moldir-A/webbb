# WT2 · A1 — Binge-time calculator (Variant 7: Movie and TV Watchlist)

Student: Amanbek Moldir · Group SE-2521 · Student ID: 255555 · Variant: 7 Movie and TV Watchlist
Assignment:A1Server-Side Programming Fundamentals with Node.js

A small web service written with **plain Node.js** (built-in `http`, no Express, no runtime
dependencies). The browser sends a form, the server validates it, calculates the binge time,
stores the result in `data/history.json` and returns an HTML page or JSON.

## The calculator (variant 7)

Inputs: number of episodes, episode length (min), hours per day available, start date.

| Output | Rule |
|---|---|
| Total watch time | `episodes × episodeLength` minutes, shown as `h:mm` (e.g. `48:34`) |
| Days needed | `ceil(totalMinutes / (hoursPerDay × 60))` — a started day counts as a full day |
| Finish date | `startDate + (daysNeeded − 1)` — the start date is day 1 |
| Category | weekend ≤ 2 days · week 3–7 days · long run > 7 days |

Input limits (the same on the client and on the server):

| Field | Type | Allowed |
|---|---|---|
| `episodes` | integer | 1 – 5000 |
| `episodeLength` | integer, minutes | 1 – 600 |
| `hoursPerDay` | number, step 0.5 | 0.5 – 24 |
| `startDate` | date `YYYY-MM-DD` | 2000-01-01 – 2100-12-31, must be a real calendar date |

## How to run

Requirements: Node.js 22 or newer (24 LTS recommended).

```bash
npm install      # nothing to download: there are no dependencies
npm test         # runs tests/*.test.js with node:test
npm start        # http://localhost:3000
npm run dev      # restarts on file changes (node --watch)
```

### Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Port of the HTTP server |

Copy `.env.example` to `.env` if you want to change it, or run `PORT=4000 npm start`.
`data/history.json` is created automatically on the first start.

## Endpoints

| Method | Path | Input | Success | Errors |
|---|---|---|---|---|
| GET | `/` | — | 200 `text/html`, the form | — |
| GET | `/style.css` | — | 200 `text/css` | — |
| POST | `/calculate` | form body (`application/x-www-form-urlencoded`) | 200 HTML result page | 400 HTML form with errors and kept values; 413 if body > 10 KB |
| GET | `/api/calculate` | same fields in the query string | 200 JSON result | 400 `{ "error": "ValidationError", "details": { … } }` |
| GET | `/api/history` | `?limit=` 1–100, default 20 | 200 JSON array, newest first | 400 for an invalid limit |
| DELETE | `/api/history` | — | 204, empty body | — |
| GET | `/api/history.csv` | — | 200 `text/csv`, download (bonus) | — |
| GET | `/history` | — | 200 HTML, last 10 calculations | — |
| GET | `/about` | — | 200 HTML: name, student ID, variant, domain | — |
| any | unknown path | — | — | 404 HTML (JSON for `/api/...`) |
| wrong method | known path | — | — | 405 with `Allow` header |

Any error while reading `data/history.json` (for example a corrupted file) is logged on the
server and answered with **500** and a generic message, without a stack trace.

### Examples

```bash
curl "http://localhost:3000/api/calculate?episodes=62&episodeLength=47&hoursPerDay=3&startDate=2026-09-12"
```

```json
{
  "input": { "episodes": 62, "episodeLength": 47, "hoursPerDay": 3, "startDate": "2026-09-12" },
  "result": {
    "totalMinutes": 2914,
    "totalWatchTime": "48:34",
    "daysNeeded": 17,
    "finishDate": "2026-09-28",
    "category": "long run"
  },
  "calculatedAt": "2026-09-12T10:15:00.000Z"
}
```

```bash
# Validation error (all fields at once)
curl -i "http://localhost:3000/api/calculate?episodes=&episodeLength=abc&hoursPerDay=25&startDate=2026-02-30"

# Form POST without the browser (client-side checks are bypassed, the server still validates)
curl -i -d "episodes=0&episodeLength=45&hoursPerDay=2&startDate=2026-09-12" http://localhost:3000/calculate

# History, CSV, clear
curl "http://localhost:3000/api/history?limit=5"
curl -OJ http://localhost:3000/api/history.csv
curl -i -X DELETE http://localhost:3000/api/history
```

Every request is logged when the response finishes:

```
2026-09-12T10:15:00.123Z POST /calculate 200 4.1ms
```

## Project structure

```
server.js              creates the server, route table (Map), 404 / 405 / 413 / 500, logging
lib/calculator.js      pure function: input -> result (no files, no request, no console)
lib/validate.js        checks the raw strings -> { ok, values, errors }
lib/storage.js         reads / writes data/history.json with fs/promises, promise queue for writes
lib/http-utils.js      sendHtml, sendJson, readBody (10 KB limit), parseForm, parseQuery, escapeHtml
lib/views.js           HTML pages: result, history, about, error pages, footer
lib/author.js          my name, student ID and variant (footer and /about)
public/index.html      form page with {{placeholders}} for values and errors
public/style.css       styles
tests/calculator.test.js
data/history.json      created by the server, not committed
```

## Screenshots

| Form | Result | 400 page |
|---|---|---|
| ![Form](docs/screenshots/form.png) | ![Result](docs/screenshots/result.png) | ![400](docs/screenshots/error-400.png) |

Phone (375 px): [form](docs/screenshots/form-mobile.png) ·
[result](docs/screenshots/result-mobile.png) · [400](docs/screenshots/error-400-mobile.png)

Postman, `GET /api/calculate`: ![Postman](docs/screenshots/postman-api-calculate.png)

## Decisions

The variant card does not say how to count a day that is only partly used, so I round the
days **up** (3.75 days -> 4 days), and the start date counts as **day 1**. The categories are
**weekend** up to 2 days, **week** 3 to 7 days and **long run** more than 7 days.
`calculator.js` is a pure function, so it can be tested without the server and reused in A2.
Routes are kept in a `Map` (`"METHOD /path"` -> handler), so 404 and 405 are handled in one
place, and history writes go through a small promise queue so two requests at the same time
do not lose a record.
