const { knex } = require('../config/database');
const logger = require('../utils/logger');

class Rating {
    static async getAverageRating(movieId) {
        try {
            const result = await knex('ratings')
                .where('movieId', movieId)
                .avg('rating as average_rating')
                .first();
            return result;
        } catch (error) {
            logger.error(`Error getting average rating: ${error.message}`);
            throw error;
        }
    }
}

module.exports = Rating;