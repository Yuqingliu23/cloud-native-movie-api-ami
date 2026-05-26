const Rating = require('../models/Rating');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class RatingService {
    async getMovieRating(movieId) {
        try {
            const result = await Rating.getAverageRating(movieId);
            if (!result || result.average_rating === null) {
                throw new ApiError(404, 'No ratings found for this movie');
            }
            return {
                movieId: parseInt(movieId),
                average_rating: parseFloat(result.average_rating)
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie rating: ${error.message}`);
            throw new ApiError(404, 'No ratings found for this movie');
        }
    }
}

module.exports = new RatingService();