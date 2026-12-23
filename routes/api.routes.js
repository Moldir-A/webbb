// /api, read-only JSON
const express = require('express');
const shows = require('../controllers/shows.controller');
const calculator = require('../controllers/calculator.controller');
const { validate } = require('../middlewares/validate');
const loadShow = require('../middlewares/load-show');
const { listQuerySchema } = require('../schemas/show.schema');
const calculatorSchema = require('../schemas/calculator.schema');

const router = express.Router();

router.get('/shows', validate(listQuerySchema, 'query'), shows.apiList);
router.get('/shows/:id', loadShow, shows.apiDetails);
router.get('/calculate', validate(calculatorSchema, 'query'), calculator.api);

module.exports = router;
