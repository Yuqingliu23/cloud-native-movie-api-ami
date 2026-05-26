const ratingService = require('../services/rating.service');
const logger = require('../utils/logger');

const getMovieRating = async (req, res) => {
    try {
        const { movieId } = req.params;
        const rating = await ratingService.getMovieRating(movieId);
        res.status(200).json(rating);
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({ error: error.message });
        }
        logger.error('Error getting movie rating:', error);
        res.status(500).send();
    }
};

module.exports = {
    getMovieRating
};