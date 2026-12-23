// validate(schema) -> middleware. Types: string, number, integer, date, enum, array
const { ValidationError } = require('../lib/errors');

function validate(schema, source = 'body') {
  return function (req, res, next) {
    const { values, errors } = checkSchema(schema, req[source] || {});

    if (Object.keys(errors).length > 0) {
      return next(new ValidationError(errors)); // 400
    }

    req.valid = values; // clean values
    next();
  };
}

// Returns { values, errors }
function checkSchema(schema, data) {
  const values = {};
  const errors = {};

  for (const field of Object.keys(schema)) {
    const rule = schema[field];
    const result = checkField(rule, data[field], rule.label || field);

    if (result.error) {
      errors[field] = result.error;
    } else if (result.value !== undefined) {
      values[field] = result.value;
    }
  }

  return { values, errors };
}

function checkField(rule, raw, label) {
  if (rule.type === 'array') {
    return checkArray(rule, raw, label);
  }

  if (Array.isArray(raw)) {
    return { error: `${label} must be one value` };
  }

  const text = raw === undefined || raw === null ? '' : String(raw).trim();

  // empty field
  if (text === '') {
    if (rule.required) return { error: `${label} is required` };
    return { value: rule.default };
  }

  if (rule.type === 'string') {
    if (rule.min !== undefined && text.length < rule.min) return { error: `${label} must have at least ${rule.min} characters` };
    if (rule.max !== undefined && text.length > rule.max) return { error: `${label} must have at most ${rule.max} characters` };
    return { value: text };
  }

  if (rule.type === 'number' || rule.type === 'integer') {
    // regex first: Number('1e3') also works
    const pattern = rule.type === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
    if (!pattern.test(text)) {
      return { error: `${label} must be ${rule.type === 'integer' ? 'a whole number' : 'a number'}` };
    }
    const number = Number(text);
    if (rule.min !== undefined && number < rule.min) return { error: `${label} must be at least ${rule.min}` };
    if (rule.max !== undefined && number > rule.max) return { error: `${label} must be at most ${rule.max}` };
    if (rule.step !== undefined && !Number.isInteger(number / rule.step)) {
      return { error: `${label} must be a multiple of ${rule.step}` };
    }
    return { value: number };
  }

  if (rule.type === 'date') {
    if (!isRealDate(text)) return { error: `${label} must be a real date in the format YYYY-MM-DD` };
    // YYYY-MM-DD compares as text
    if (rule.min !== undefined && text < rule.min) return { error: `${label} must be ${rule.min} or later` };
    if (rule.max !== undefined && text > rule.max) return { error: `${label} must be ${rule.max} or earlier` };
    return { value: text };
  }

  if (rule.type === 'enum') {
    if (!rule.values.includes(text)) return { error: `${label} must be one of: ${rule.values.join(', ')}` };
    return { value: text };
  }

  throw new Error(`Unknown type in schema: ${rule.type}`);
}

function checkArray(rule, raw, label) {
  // one checkbox = string, many = array
  const list = raw === undefined || raw === null ? [] : [].concat(raw);
  const items = list.map((item) => String(item).trim()).filter((item) => item !== '');

  if (items.length === 0) {
    if (rule.required) return { error: `${label} is required` };
    return { value: rule.default };
  }
  if (rule.values) {
    const wrong = items.find((item) => !rule.values.includes(item));
    if (wrong) return { error: `${label}: "${wrong}" is not allowed` };
  }
  const unique = [...new Set(items)]; // no repeats
  if (rule.min !== undefined && unique.length < rule.min) return { error: `${label}: choose at least ${rule.min}` };
  if (rule.max !== undefined && unique.length > rule.max) return { error: `${label}: choose at most ${rule.max}` };
  return { value: unique };
}

// rejects dates like 2026-02-30
function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text + 'T00:00:00Z');
  return !isNaN(date) && date.toISOString().slice(0, 10) === text;
}

module.exports = { validate, checkSchema };
