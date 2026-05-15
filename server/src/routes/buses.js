const express = require('express');
const router = express.Router();
const { getBuses } = require('../controllers/busController');

router.get('/search', getBuses);

module.exports = router;
