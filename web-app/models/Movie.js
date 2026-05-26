const { knex } = require('../config/database');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class Movie {
    static async findById(movieId) {
        try {
            const movie = await knex('movies')
                .where('movieId', movieId)
                .first();
            
            if (!movie) {
                logger.warn(`Movie not found with id: ${movieId}`);
                return null;
            }

            return movie;
        } catch (error) {
            logger.error(`Error finding movie: ${error.message}`);
            throw new ApiError(500, 'Database error while finding movie');
        }
    }

    static async findRatings(movieId) {
        try {
            const ratings = await knex('ratings')
                .where('movieId', movieId)
                .avg('rating as average_rating')
                .first();

            return ratings;
        } catch (error) {
            logger.error(`Error finding movie ratings: ${error.message}`);
            throw new ApiError(500, 'Database error while finding movie ratings');
        }
    }

    static async findLinks(movieId) {
        try {
            const links = await knex('links')
                .where('movieId', movieId)
                .first();

            return links;
        } catch (error) {
            logger.error(`Error finding movie links: ${error.message}`);
            throw new ApiError(500, 'Database error while finding movie links');
        }
    }

    static async findByGenre(genre) {
        try {
            const movies = await knex('movies')
                .whereRaw('FIND_IN_SET(?, genres) > 0', [genre]);

            return movies;
        } catch (error) {
            logger.error(`Error finding movies by genre: ${error.message}`);
            throw new ApiError(500, 'Database error while finding movies by genre');
        }
    }
}

module.exports = Movie;