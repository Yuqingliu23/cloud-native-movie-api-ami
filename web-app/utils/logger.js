const winston = require('winston');
const { format } = winston;
const { constants } = require('../config');

// Define log levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4
};

// Define level based on environment
const level = () => {
    const env = constants.NODE_ENV || 'development';
    const isDevelopment = env === 'development';
    return isDevelopment ? 'debug' : 'warn';
};

// Define colors for each level
const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue'
};

// Add colors to winston
winston.addColors(colors);

// Define the format for logging
const logFormat = format.combine(
    // Add timestamp
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
    // Add colors
    format.colorize({ all: true }),
    // Add the message
    format.printf(
        (info) => `${info.timestamp} ${info.level}: ${info.message}`
    )
);

// Define transports
const transports = [
    // Console transport
    new winston.transports.Console(),
    // File transport for all logs
    new winston.transports.File({
        filename: 'logs/all.log'
    }),
    // File transport for error logs
    new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error'
    })
];

// Create the logger
const logger = winston.createLogger({
    level: level(),
    levels,
    format: logFormat,
    transports
});

// Create a stream object for Morgan
const stream = {
    write: (message) => logger.http(message.trim())
};

// Export logger and stream
module.exports = {
    logger,
    stream
};

// Export convenience methods
module.exports.error = (...args) => logger.error.apply(logger, args);
module.exports.warn = (...args) => logger.warn.apply(logger, args);
module.exports.info = (...args) => logger.info.apply(logger, args);
module.exports.http = (...args) => logger.http.apply(logger, args);
module.exports.debug = (...args) => logger.debug.apply(logger, args);

// Log unhandled rejections
process.on('unhandledRejection', (error) => {
    logger.error('Unhandled Rejection:', error);
});

// Log uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});