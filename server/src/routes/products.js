const express = require('express');
const router = express.Router();
const { search, popularSearches } = require('../controllers/productController');

router.get('/search', search);
router.get('/popular', popularSearches);

module.exports = router;
