const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movie.controller');
const authenticateJWT = require('../middleware/auth');

// Movie routes
router.get('/', authenticateJWT, movieController.getMovieByQuery);
router.get('/:movieId', authenticateJWT, movieController.getMovie);

module.exports = router;