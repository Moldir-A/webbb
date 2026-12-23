// /calculator
const express = require('express');
const calculator = require('../controllers/calculator.controller');

const router = express.Router();

router.get('/', calculator.page);

module.exports = router;
