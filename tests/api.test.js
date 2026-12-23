// API tests (Supertest)
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../app');

test('GET /api/shows returns an array with the seed data', async () => {
  const res = await request(app).get('/api/shows');
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 8);
});

test('GET /api/shows?status=done returns only done shows', async () => {
  const res = await request(app).get('/api/shows?status=done');
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.length > 0);
  assert.ok(res.body.every((show) => show.status === 'done'));
});

test('GET /api/shows?sort=year&order=desc is sorted by year, newest first', async () => {
  const res = await request(app).get('/api/shows?sort=year&order=desc');
  const years = res.body.map((show) => show.year);
  const sorted = [...years].sort((a, b) => b - a);
  assert.deepStrictEqual(years, sorted);
});

test('GET /api/shows?q= searches without letter case', async () => {
  const res = await request(app).get('/api/shows?q=INTERSTELLAR');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body[0].title, 'Interstellar');
});

test('GET /api/shows with a wrong sort or order returns 400', async () => {
  const res1 = await request(app).get('/api/shows?sort=password');
  assert.strictEqual(res1.status, 400);
  assert.strictEqual(res1.body.error, 'ValidationError');
  assert.ok(res1.body.details.sort);

  const res2 = await request(app).get('/api/shows?order=up');
  assert.strictEqual(res2.status, 400);
});

test('GET /api/shows/:id returns one show', async () => {
  const list = await request(app).get('/api/shows');
  const first = list.body[0];
  const res = await request(app).get('/api/shows/' + first.id);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.id, first.id);
});

test('GET /api/shows/:id with an unknown id returns 404 JSON', async () => {
  const res = await request(app).get('/api/shows/no-such-id');
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.body.error, 'NotFound');
  assert.ok(res.body.message);
});

test('GET /api/calculate returns the A1 result', async () => {
  const res = await request(app).get('/api/calculate?episodes=62&episodeLength=47&hoursPerDay=3&startDate=2026-09-12');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.result.totalWatchTime, '48:34');
  assert.strictEqual(res.body.result.daysNeeded, 17);
});

test('GET /api/calculate with wrong values returns 400 with all errors', async () => {
  const res = await request(app).get('/api/calculate?episodes=0&episodeLength=abc&hoursPerDay=25&startDate=2026-02-30');
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(Object.keys(res.body.details).sort(), ['episodeLength', 'episodes', 'hoursPerDay', 'startDate']);
});

test('unknown /api/ path returns 404 JSON', async () => {
  const res = await request(app).get('/api/nothing');
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.body.error, 'NotFound');
});
