

function sendHtml(res, status, html) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
  const LIMIT = 10 * 1024;
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    let tooLarge = false;

    req.on('data', (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > LIMIT) {
        tooLarge = true;
        const err = new Error('Request body is larger than 10 KB');
        err.status = 413;
        reject(err);
        return;
      }
      body += chunk;
    });

    req.on('end', () => {
      if (!tooLarge) resolve(body);
    });

    req.on('error', reject);
  });
}

function parseForm(text) {
  return Object.fromEntries(new URLSearchParams(text));
}

function parseQuery(url) {
  return Object.fromEntries(url.searchParams);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { sendHtml, sendJson, readBody, parseForm, parseQuery, escapeHtml };
