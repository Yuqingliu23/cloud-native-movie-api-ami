const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {

    const statusCode = err.statusCode || 500;
    

    if (process.env.NODE_ENV === 'development') {
        logger.error('Error 💥:', err);
        return res.status(statusCode).json({
            error: err.message,
            stack: err.stack
        });
    }

    res.status(statusCode).json({
        error: err.isOperational ? err.message : 'Something went wrong!'
    });
};

module.exports = errorHandler;