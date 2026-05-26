const { knex } = require('../config/database');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class MovieService {
    async getMovieById(movieId) {
        try {
            const movie = await knex('movies')
                .where('movieId', movieId)
                .first();
            
            if (!movie) {
                throw new ApiError(404, 'Movie not found');
            }
            return {
                movieId: movie.movieId,
                title: movie.title,
                genres: movie.genres ? movie.genres.split('|') : []
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie by id: ${error.message}`);
            throw new ApiError(404, 'Movie not found');
        }
    }

    async getMovieRating(movieId) {
        try {
            const result = await knex('ratings')
                .where('movieId', movieId)
                .avg('rating as average_rating')
                .first();

            if (!result || result.average_rating === null) {
                throw new ApiError(404, 'No ratings found for this movie');
            }

            return {
                movieId: parseInt(movieId),
                average_rating: result.average_rating
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie rating: ${error.message}`);
            throw new ApiError(404, 'No ratings found for this movie');
        }
    }

    async getMovieLinks(movieId) {
        try {
            const links = await knex('links')
                .where('movieId', movieId)
                .first();

            if (!links) {
                throw new ApiError(404, 'No links found for this movie');
            }

            return {
                movieId: parseInt(movieId),
                imdbId: links.imdbId,
                tmdbId: links.tmdbId
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie links: ${error.message}`);
            throw new ApiError(404, 'No links found for this movie');
        }
    }

    async getMovieGenres(movieId) {
        try {
            const movie = await this.getMovieById(movieId);
            return {
                movieId: parseInt(movieId),
                genres: movie.genres
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie genres: ${error.message}`);
            throw new ApiError(404, 'Movie not found');
        }
    }
}

module.exports = new MovieService();