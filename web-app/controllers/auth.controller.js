const jwt = require('jsonwebtoken');
const { constants } = require('../config');
const logger = require('../utils/logger');
const User = require('../models/User');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, username: user.username },
        constants.JWT.SECRET,
        { expiresIn: constants.JWT.EXPIRES_IN }
    );
};

const register = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).send();
        }

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(409).send();
        }

        // Create new user
        const newUser = await User.create({
            email: email,
            password: password, // In production, password should be hashed
            username: email
        });

        logger.info(`User registered successfully: ${email}`);
        return res.status(201).send();
    } catch (error) {
        logger.error('Registration error:', error);
        return res.status(500).send();
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).send();
        }

        // Find user
        const user = await User.findByEmail(email);
        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = generateToken(user);
        
        logger.info(`User logged in successfully: ${email}`);
        return res.status(200).json({ token });
    } catch (error) {
        logger.error('Login error:', error);
        return res.status(500).send();
    }
};

module.exports = {
    register,
    login
};