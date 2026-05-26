const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/rating.controller');
const authenticateJWT = require('../middleware/auth');

// Rating routes
router.get('/:movieId', authenticateJWT, ratingController.getMovieRating);

module.exports = router;