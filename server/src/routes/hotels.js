const express = require('express');
const router = express.Router();
const { getHotels } = require('../controllers/hotelController');

router.get('/search', getHotels);

module.exports = router;
