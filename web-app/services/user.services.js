const User = require('../models/User');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

class UserService {
    async getUserById(userId) {
        try {
            const user = await User.findById(userId);
            if (!user) {
                throw new ApiError(404, 'User not found');
            }
            
            // Remove sensitive information
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (error) {
            logger.error(`Error in getUserById: ${error.message}`);
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError(500, 'Error retrieving user');
        }
    }

    async getUserByUsername(username) {
        try {
            const user = await User.findByUsername(username);
            if (!user) {
                throw new ApiError(404, 'User not found');
            }
            
            // Remove sensitive information
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (error) {
            logger.error(`Error in getUserByUsername: ${error.message}`);
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError(500, 'Error retrieving user');
        }
    }

    async updateUser(userId, userData) {
        try {
            // Validate user exists
            const existingUser = await User.findById(userId);
            if (!existingUser) {
                throw new ApiError(404, 'User not found');
            }

            // Remove sensitive fields from update
            const { password, id, created_at, ...updateData } = userData;

            // Update user
            const updatedUser = await User.update(userId, updateData);
            
            // Remove sensitive information
            const { password: _, ...userWithoutPassword } = updatedUser;
            return userWithoutPassword;
        } catch (error) {
            logger.error(`Error in updateUser: ${error.message}`);
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError(500, 'Error updating user');
        }
    }

    async deleteUser(userId) {
        try {
            // Validate user exists
            const existingUser = await User.findById(userId);
            if (!existingUser) {
                throw new ApiError(404, 'User not found');
            }

            await User.delete(userId);
            return true;
        } catch (error) {
            logger.error(`Error in deleteUser: ${error.message}`);
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError(500, 'Error deleting user');
        }
    }

    async validateUserCredentials(username, password) {
        try {
            const user = await User.findByUsername(username);
            if (!user) {
                throw new ApiError(401, 'Invalid credentials');
            }

            // In production, use proper password comparison
            if (user.password !== password) {
                throw new ApiError(401, 'Invalid credentials');
            }

            return user;
        } catch (error) {
            logger.error(`Error in validateUserCredentials: ${error.message}`);
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError(500, 'Error validating credentials');
        }
    }
}

module.exports = new UserService();