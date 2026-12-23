const test = require('node:test');
const assert = require('node:assert');
const { calculateBingeTime } = require('../lib/calculator');


test('10 episodes x 45 min, 2 h per day -> 7:30, 4 days, week', () => {
  const result = calculateBingeTime({ episodes: 10, episodeLength: 45, hoursPerDay: 2, startDate: '2026-09-12' });
  assert.deepStrictEqual(result, {
    totalMinutes: 450,
    totalWatchTime: '7:30',
    daysNeeded: 4,
    finishDate: '2026-09-15',
    category: 'week',
  });
});

test('62 episodes x 47 min, 3 h per day -> 48:34, 17 days, long run', () => {
  const result = calculateBingeTime({ episodes: 62, episodeLength: 47, hoursPerDay: 3, startDate: '2026-01-01' });
  assert.strictEqual(result.totalWatchTime, '48:34');
  assert.strictEqual(result.daysNeeded, 17);
  assert.strictEqual(result.finishDate, '2026-01-17');
  assert.strictEqual(result.category, 'long run');
});

test('one movie of 148 min, 3 h per day -> 2:28, 1 day, weekend', () => {
  const result = calculateBingeTime({ episodes: 1, episodeLength: 148, hoursPerDay: 3, startDate: '2026-12-12' });
  assert.strictEqual(result.totalWatchTime, '2:28');
  assert.strictEqual(result.daysNeeded, 1);
  assert.strictEqual(result.finishDate, '2026-12-12'); 
  assert.strictEqual(result.category, 'weekend');
});


test('boundary: exactly 2 days is still weekend', () => {
  const result = calculateBingeTime({ episodes: 8, episodeLength: 60, hoursPerDay: 4, startDate: '2026-09-12' });
  assert.strictEqual(result.daysNeeded, 2);
  assert.strictEqual(result.category, 'weekend');
});

test('boundary: 1 minute more than 2 days becomes 3 days, week', () => {
  const result = calculateBingeTime({ episodes: 1, episodeLength: 481, hoursPerDay: 4, startDate: '2026-09-12' });
  assert.strictEqual(result.daysNeeded, 3);
  assert.strictEqual(result.category, 'week');
});

test('boundary: exactly 7 days is still week', () => {
  const result = calculateBingeTime({ episodes: 14, episodeLength: 60, hoursPerDay: 2, startDate: '2026-09-12' });
  assert.strictEqual(result.daysNeeded, 7);
  assert.strictEqual(result.finishDate, '2026-09-18');
  assert.strictEqual(result.category, 'week');
});

test('boundary: 8 days is long run', () => {
  const result = calculateBingeTime({ episodes: 15, episodeLength: 60, hoursPerDay: 2, startDate: '2026-09-12' });
  assert.strictEqual(result.daysNeeded, 8);
  assert.strictEqual(result.category, 'long run');
});

test('finish date goes into the next year', () => {
  const result = calculateBingeTime({ episodes: 5, episodeLength: 60, hoursPerDay: 1, startDate: '2026-12-30' });
  assert.strictEqual(result.finishDate, '2027-01-03');
});
