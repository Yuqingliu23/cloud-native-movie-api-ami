const jwt = require('jsonwebtoken');
const { constants } = require('../config');
const { logger } = require('../utils/logger');

const authenticateJWT = (req, res, next) => {
    
    // logger.debug('Request Headers:', req.headers);

    let token = 
        req.headers['authorization'] || 
        req.headers['Authorization'] || 
        req.headers['token'];

    if (token && token.startsWith('Bearer ')) {
        token = token.split(' ')[1];
    }

    if (typeof token === 'string' && token.startsWith('"') && token.endsWith('"')) {
        token = token.slice(1, -1);
    }

    if (!token) {
        // logger.debug('No token provided');
        return res.status(401).send('Unauthorized: No token provided');
    }

    try {
        const decoded = jwt.verify(token, constants.JWT.SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        //logger.debug('Token verification error:', err.message);
        return res.status(401).send('Unauthorized: Invalid token');
    }
};

module.exports = authenticateJWT;