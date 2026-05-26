const jwt = require('jsonwebtoken');
const { constants } = require('../config');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

class AuthService {
    generateToken(user) {
        return jwt.sign(
            { id: user.id, username: user.username },
            constants.JWT.SECRET,
            { expiresIn: constants.JWT.EXPIRES_IN }
        );
    }

    async register(email, password) {
        const existingUser = await User.findByUsername(email);
        if (existingUser) {
            throw new ApiError(409, 'User already exists');
        }

        const userId = await User.create({
            username: email,
            password: password  // Note: In production, password should be hashed
        });

        return userId;
    }

    async login(email, password) {
        const user = await User.findByUsername(email);
        if (!user || user.password !== password) {
            throw new ApiError(401, 'Invalid credentials');
        }

        const token = this.generateToken(user);
        return { token, user };
    }
}

module.exports = new AuthService();