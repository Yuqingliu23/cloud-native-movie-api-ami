const linkService = require('../services/link.services');
const logger = require('../utils/logger');

const getMovieLinks = async (req, res) => {
    try {
        const { movieId } = req.params;
        const links = await linkService.getMovieLinks(movieId);
        res.status(200).json(links);
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({ error: error.message });
        }
        logger.error('Error getting movie links:', error);
        res.status(500).send();
    }
};

module.exports = {
    getMovieLinks
};