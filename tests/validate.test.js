// Validator tests
const test = require('node:test');
const assert = require('node:assert');
const { checkSchema } = require('../middlewares/validate');
const { showSchema } = require('../schemas/show.schema');

const goodShow = {
  title: '  Dark ',
  type: 'series',
  year: '2017',
  genres: ['Mystery', 'Drama'],
  status: 'done',
  rating: '8',
  note: '',
};

test('valid show: values get the right types', () => {
  const { values, errors } = checkSchema(showSchema, goodShow);
  assert.deepStrictEqual(errors, {});
  assert.strictEqual(values.title, 'Dark'); // trimmed
  assert.strictEqual(values.year, 2017); // string -> number
  assert.strictEqual(values.rating, 8);
  assert.deepStrictEqual(values.genres, ['Mystery', 'Drama']);
  assert.strictEqual(values.note, undefined); // optional and empty
});

test('one checkbox comes as a string and becomes an array', () => {
  const { values } = checkSchema(showSchema, { ...goodShow, genres: 'Drama' });
  assert.deepStrictEqual(values.genres, ['Drama']);
});

test('all errors come back at once', () => {
  const { errors } = checkSchema(showSchema, { title: '', type: 'cartoon', year: '1500', rating: '11' });
  assert.deepStrictEqual(Object.keys(errors).sort(), ['genres', 'rating', 'status', 'title', 'type', 'year']);
});

test('integer does not accept 7.5, "1e3" or text', () => {
  const schema = { n: { type: 'integer', min: 1, max: 5000 } };
  assert.ok(checkSchema(schema, { n: '7.5' }).errors.n);
  assert.ok(checkSchema(schema, { n: '1e3' }).errors.n);
  assert.ok(checkSchema(schema, { n: 'abc' }).errors.n);
});

test('number with step: 1.5 is ok, 1.3 is not', () => {
  const schema = { h: { type: 'number', min: 0.5, max: 24, step: 0.5 } };
  assert.strictEqual(checkSchema(schema, { h: '1.5' }).values.h, 1.5);
  assert.ok(checkSchema(schema, { h: '1.3' }).errors.h);
});

test('date must be real and inside min / max', () => {
  const schema = { d: { type: 'date', min: '2000-01-01', max: '2100-12-31' } };
  assert.strictEqual(checkSchema(schema, { d: '2024-02-29' }).values.d, '2024-02-29');
  assert.ok(checkSchema(schema, { d: '2026-02-30' }).errors.d);
  assert.ok(checkSchema(schema, { d: '1999-12-31' }).errors.d);
});

test('string length and default value', () => {
  const schema = {
    title: { type: 'string', required: true, min: 2, max: 5 },
    order: { type: 'enum', values: ['asc', 'desc'], default: 'asc' },
  };
  assert.ok(checkSchema(schema, { title: 'a' }).errors.title);
  assert.ok(checkSchema(schema, { title: 'abcdef' }).errors.title);
  assert.strictEqual(checkSchema(schema, { title: 'abc' }).values.order, 'asc');
});
