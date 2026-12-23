
const author = require('./author');
const { escapeHtml } = require('./http-utils');

function footer() {
  return `<footer class="site-footer">
    ${escapeHtml(author.fullName)} · Student ID ${escapeHtml(author.studentId)} · ${escapeHtml(author.group)} · Variant ${author.variant}: ${author.domain}
  </footer>`;
}

function layout(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site-header">
    <a href="/">Calculator</a>
    <a href="/history">History</a>
    <a href="/about">About</a>
  </header>
  <main class="container">
    ${content}
  </main>
  ${footer()}
</body>
</html>`;
}

function renderForm(template, values, errors) {
  let html = template.replace('{{footer}}', footer());
  const fields = ['episodes', 'episodeLength', 'hoursPerDay', 'startDate'];
  for (const field of fields) {
    html = html.replace(`{{${field}}}`, escapeHtml(values[field] || ''));
    html = html.replace(`{{${field}_error}}`, escapeHtml(errors[field] || ''));
  }
  return html;
}

function categoryBadge(category) {
  const css = { weekend: 'green', week: 'yellow', 'long run': 'red' }[category];
  return `<span class="badge ${css}">${escapeHtml(category)}</span>`;
}

function historyTable(records) {
  if (records.length === 0) return '<p>No calculations yet.</p>';
  let rows = '';
  for (const r of records) {
    rows += `<tr>
      <td>${r.input.episodes} × ${r.input.episodeLength} min</td>
      <td>${r.input.hoursPerDay} h</td>
      <td>${r.input.startDate}</td>
      <td>${r.result.totalWatchTime}</td>
      <td>${r.result.daysNeeded}</td>
      <td>${r.result.finishDate}</td>
      <td>${categoryBadge(r.result.category)}</td>
    </tr>`;
  }
  return `<div class="table-wrap"><table>
    <tr><th>Episodes</th><th>Per day</th><th>Start</th><th>Total</th><th>Days</th><th>Finish</th><th>Category</th></tr>
    ${rows}
  </table></div>`;
}

function renderResult(record, lastTen) {
  const input = record.input;
  const result = record.result;
  return layout('Result', `
    <h1>Result</h1>
    <div class="card">
      <h2>Input</h2>
      <p>Episodes: <b>${input.episodes}</b></p>
      <p>Episode length: <b>${input.episodeLength} min</b></p>
      <p>Hours per day: <b>${input.hoursPerDay} h</b></p>
      <p>Start date: <b>${input.startDate}</b></p>
    </div>
    <div class="card">
      <h2>Result</h2>
      <p>Total watch time: <b>${result.totalWatchTime}</b> (h:min)</p>
      <p>Days needed: <b>${result.daysNeeded}</b></p>
      <p>Finish date: <b>${result.finishDate}</b></p>
      <p>Category: ${categoryBadge(result.category)}</p>
    </div>
    <p>
      <a class="btn" href="/">Calculate again</a>
      <a class="btn" href="/history">Last 10 calculations</a>
    </p>
    <h2>Last 10 calculations</h2>
    ${historyTable(lastTen)}`);
}

function renderHistory(records) {
  return layout('History', `
    <h1>Last 10 calculations</h1>
    ${historyTable(records)}
    <p><a class="btn" href="/">Calculate again</a></p>`);
}

function renderAbout() {
  return layout('About', `
    <h1>About</h1>
    <div class="card">
      <p>Name: <b>${escapeHtml(author.fullName)}</b></p>
      <p>Student ID: <b>${escapeHtml(author.studentId)}</b></p>
      <p>Group: <b>${escapeHtml(author.group)}</b></p>
      <p>Variant: <b>${author.variant}</b></p>
      <p>Domain: <b>${author.domain}</b></p>
    </div>`);
}

function renderMessage(title, message) {
  return layout(title, `
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    <p><a class="btn" href="/">Back to the calculator</a></p>`);
}

module.exports = { renderForm, renderResult, renderHistory, renderAbout, renderMessage };
