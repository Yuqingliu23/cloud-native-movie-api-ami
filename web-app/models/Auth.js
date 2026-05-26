const jwt = require('jsonwebtoken');
const { constants } = require('../config');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class Auth {
    static generateToken(user) {
        try {
            return jwt.sign(
                { id: user.id, username: user.username },
                constants.JWT.SECRET,
                { expiresIn: constants.JWT.EXPIRES_IN }
            );
        } catch (error) {
            logger.error(`Error generating token: ${error.message}`);
            throw new ApiError(500, 'Error generating authentication token');
        }
    }

    static verifyToken(token) {
        try {
            return jwt.verify(token, constants.JWT.SECRET);
        } catch (error) {
            logger.error(`Error verifying token: ${error.message}`);
            throw new ApiError(401, 'Invalid authentication token');
        }
    }

    static extractTokenFromHeader(headers) {
        let token = headers['authorization'] || 
                   headers['Authorization'] || 
                   headers['token'];

        if (token && token.startsWith('Bearer ')) {
            token = token.split(' ')[1];
        }

        if (typeof token === 'string' && token.startsWith('"') && token.endsWith('"')) {
            token = token.slice(1, -1);
        }

        return token;
    }
}

module.exports = Auth;