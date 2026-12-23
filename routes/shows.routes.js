// /shows
const express = require('express');
const shows = require('../controllers/shows.controller');
const { validate } = require('../middlewares/validate');
const loadShow = require('../middlewares/load-show');
const { showSchema, listQuerySchema } = require('../schemas/show.schema');

const router = express.Router();

router.get('/', validate(listQuerySchema, 'query'), shows.list);
router.get('/new', shows.newForm); // before /:id
router.post('/', validate(showSchema), shows.create);

router.get('/:id', loadShow, shows.details);
router.get('/:id/edit', loadShow, shows.editForm);
router.post('/:id', loadShow, validate(showSchema), shows.update); // same schema as create
router.post('/:id/delete', loadShow, shows.remove);

module.exports = router;
