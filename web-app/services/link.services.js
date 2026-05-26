const Link = require('../models/Link');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class LinkService {
    async getMovieLinks(movieId) {
        try {
            const link = await Link.findByMovieId(movieId);
            if (!link) {
                throw new ApiError(404, 'Movie not found');
            }
            return {
                movieId: parseInt(movieId),
                imdbId: link.imdbId,
                tmdbId: link.tmdbId
            };
        } catch (error) {
            if (error.statusCode) {
                throw error;
            }
            logger.error(`Error getting movie links: ${error.message}`);
            throw new ApiError(404, 'Movie not found');
        }
    }
}

module.exports = new LinkService();