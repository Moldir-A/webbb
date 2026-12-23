// A1 calculator
const { calculateBingeTime } = require('../lib/calculator');
const { checkSchema } = require('../middlewares/validate');
const calculatorSchema = require('../schemas/calculator.schema');

// GET /calculator
function page(req, res) {
  // empty form
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', { title: 'Calculator', values: {}, errors: {}, result: null });
  }

  const { values, errors } = checkSchema(calculatorSchema, req.query);

  if (Object.keys(errors).length > 0) {
    // 400: form with errors
    return res.status(400).render('calculator', { title: 'Calculator', values: req.query, errors, result: null });
  }

  res.render('calculator', {
    title: 'Calculator',
    values: req.query,
    errors: {},
    result: calculateBingeTime(values),
  });
}

// GET /api/calculate
function api(req, res) {
  res.json({ input: req.valid, result: calculateBingeTime(req.valid) });
}

module.exports = { page, api };
