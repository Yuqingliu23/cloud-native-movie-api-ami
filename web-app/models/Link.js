const { knex } = require('../config/database');
const logger = require('../utils/logger');

class Link {
    static async findByMovieId(movieId) {
        try {
            return await knex('links')
                .where('movieId', movieId)
                .first();
        } catch (error) {
            logger.error(`Error finding link by movieId: ${error.message}`);
            throw error;
        }
    }
}

module.exports = Link;