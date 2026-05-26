const express = require('express');
const router = express.Router();
const movieRoutes = require('./movie.route');
const linkRoutes = require('./link.route');
const ratingRoutes = require('./rating.route');
const { knex } = require('../config/database');
const logger = require('../utils/logger');
const authController = require('../controllers/auth.controller');

// Health check route - reject non-GET methods
router.all('/healthcheck', (req, res) => {
    // Return 400 for any non-GET method
    if (req.method !== 'GET') {
        return res.status(400).send();
    }

    // Handle GET request
    if (Object.keys(req.query).length > 0) {
        return res.status(400).send();
    }

    knex.raw('SELECT 1')
        .timeout(5000)
        .then(() => {
            logger.info('Database connection successful');
            res.status(200).send({ status: 'OK' });
        })
        .catch(err => {
            logger.error('Database connection failed:', err.message);
            res.status(503).send();
        });
});

// Auth routes
router.post('/register', authController.register);

router.post('/login', authController.login);

// Movie routes
router.use('/movie', movieRoutes);

// Link routes
router.use('/link', linkRoutes);

// Rating routes
router.use('/rating', ratingRoutes);

module.exports = router;