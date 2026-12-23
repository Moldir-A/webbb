const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const { calculateBingeTime } = require('./lib/calculator');
const { validateInput } = require('./lib/validate');
const storage = require('./lib/storage');
const { sendHtml, sendJson, readBody, parseForm, parseQuery } = require('./lib/http-utils');
const views = require('./lib/views');

const PORT = process.env.PORT || 3000;


async function showForm(req, res) {
  const template = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf8');
  sendHtml(res, 200, views.renderForm(template, {}, {}));
}

async function showCss(req, res) {
  const css = await fs.readFile(path.join(__dirname, 'public', 'style.css'), 'utf8');
  res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
  res.end(css);
}

async function calculateFromForm(req, res) {
  const body = await readBody(req); 
  const raw = parseForm(body);
  const check = validateInput(raw);

  if (!check.ok) {

    const template = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf8');
    sendHtml(res, 400, views.renderForm(template, raw, check.errors));
    return;
  }

  const result = calculateBingeTime(check.values);
  const record = await storage.addRecord(check.values, result);
  const lastTen = await storage.getHistory(10);
  sendHtml(res, 200, views.renderResult(record, lastTen));
}
async function calculateApi(req, res, url) {
  const check = validateInput(parseQuery(url));

  if (!check.ok) {
    sendJson(res, 400, { error: 'ValidationError', details: check.errors });
    return;
  }

  const result = calculateBingeTime(check.values);
  const record = await storage.addRecord(check.values, result);
  sendJson(res, 200, {
    input: record.input,
    result: record.result,
    calculatedAt: record.createdAt,
  });
}

async function historyApi(req, res, url) {
  let limit = 20;
  const text = url.searchParams.get('limit');
  if (text !== null) {
    if (!/^\d+$/.test(text) || Number(text) < 1 || Number(text) > 100) {
      sendJson(res, 400, { error: 'ValidationError', details: { limit: 'limit must be an integer between 1 and 100' } });
      return;
    }
    limit = Number(text);
  }
  sendJson(res, 200, await storage.getHistory(limit));
}
async function deleteHistory(req, res) {
  await storage.clearHistory();
  res.writeHead(204); 
  res.end();
}

async function historyCsv(req, res) {
  const records = await storage.readHistory();
  let csv = 'id,createdAt,episodes,episodeLength,hoursPerDay,startDate,totalWatchTime,daysNeeded,finishDate,category\n';
  for (const r of records) {
    csv += [r.id, r.createdAt, r.input.episodes, r.input.episodeLength, r.input.hoursPerDay,
      r.input.startDate, r.result.totalWatchTime, r.result.daysNeeded, r.result.finishDate,
      r.result.category].join(',') + '\n';
  }
  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="history.csv"',
  });
  res.end(csv);
}

async function historyPage(req, res) {
  sendHtml(res, 200, views.renderHistory(await storage.getHistory(10)));
}

async function aboutPage(req, res) {
  sendHtml(res, 200, views.renderAbout());
}


const routes = new Map([
  ['GET /', showForm],
  ['GET /style.css', showCss],
  ['POST /calculate', calculateFromForm],
  ['GET /api/calculate', calculateApi],
  ['GET /api/history', historyApi],
  ['DELETE /api/history', deleteHistory],
  ['GET /api/history.csv', historyCsv],
  ['GET /history', historyPage],
  ['GET /about', aboutPage],
]);

function getAllowedMethods(pathname) {
  const methods = [];
  for (const key of routes.keys()) {
    const [method, routePath] = key.split(' ');
    if (routePath === pathname) methods.push(method);
  }
  return methods;
}

function sendError(res, pathname, status, title, message) {
  if (pathname.startsWith('/api/')) {
    sendJson(res, status, { error: title, message: message });
  } else {
    sendHtml(res, status, views.renderMessage(title, message));
  }
}


const server = http.createServer(async (req, res) => {
  // Logging: one line when the response is finished
  const start = performance.now();
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });

  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  try {
    const handler = routes.get(req.method + ' ' + pathname);
    if (handler) {
      await handler(req, res, url);
      return;
    }

    const allowed = getAllowedMethods(pathname);
    if (allowed.length > 0) {
      res.setHeader('Allow', allowed.join(', '));
      sendError(res, pathname, 405, 'Method Not Allowed', `Use ${allowed.join(' or ')} for ${pathname}`);
    } else {
      sendError(res, pathname, 404, 'Not Found', `The page ${pathname} does not exist`);
    }
  } catch (err) {
    if (res.headersSent) return; 
    if (err.status === 413) {
      res.setHeader('Connection', 'close');
      sendError(res, pathname, 413, 'Payload Too Large', err.message);
      return;
    }
   
    console.error(err);
    sendError(res, pathname, 500, 'Internal Server Error', 'Something went wrong. Please try again later.');
  }
});

async function start() {
  try {
    await fs.access(storage.FILE);
  } catch {
    await storage.clearHistory(); // writes []
  }
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
