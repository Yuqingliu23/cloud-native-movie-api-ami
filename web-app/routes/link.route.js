const express = require('express');
const router = express.Router();
const linkController = require('../controllers/link.controller');
const authenticateJWT = require('../middleware/auth');

// Link routes
router.get('/:movieId', authenticateJWT, linkController.getMovieLinks);

module.exports = router;