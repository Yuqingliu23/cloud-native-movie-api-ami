const movieService = require('../services/movies.services');
const Movie = require('../models/Movie');
const logger = require('../utils/logger');

const getMovie = async (req, res, next) => {
    try {
        const { movieId } = req.params;
        const movie = await movieService.getMovieById(movieId);
        
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }

        return res.status(200).json({
            movieId: movie.movieId,
            title: movie.title,
            genres: movie.genres
        });
    } catch (error) {
        next(error);
    }
};

const getMovieByQuery = async (req, res, next) => {
    try {
        const { id } = req.query;
        
        if (!id) {
            return res.status(400).json({ error: "Missing id parameter" });
        }

        const movie = await movieService.getMovieById(id);
        
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }

        return res.status(200).json({
            movieId: movie.movieId,
            title: movie.title,
            genres: movie.genres
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMovie,
    getMovieByQuery
};