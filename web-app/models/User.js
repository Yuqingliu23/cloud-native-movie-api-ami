const logger = require('../utils/logger');

// In-memory user storage
const users = [
    { id: 1, username: '1', email: '1@example.com', password: '1' },
    { id: 2, username: '2', email: '2@example.com', password: '2' }
];

class User {
    static findById(id) {
        try {
            const user = users.find(u => u.id === parseInt(id));
            return Promise.resolve(user || null);
        } catch (error) {
            logger.error(`Error finding user by id: ${error.message}`);
            return Promise.reject(error);
        }
    }

    static findByEmail(email) {
        try {
            const user = users.find(u => u.email === email);
            return Promise.resolve(user || null);
        } catch (error) {
            logger.error(`Error finding user by email: ${error.message}`);
            return Promise.reject(error);
        }
    }

    static create(userData) {
        try {
            const newUser = {
                id: users.length + 1,
                ...userData
            };
            users.push(newUser);
            return Promise.resolve(newUser);
        } catch (error) {
            logger.error(`Error creating user: ${error.message}`);
            return Promise.reject(error);
        }
    }

    static update(id, userData) {
        try {
            const index = users.findIndex(u => u.id === parseInt(id));
            if (index === -1) {
                return Promise.resolve(null);
            }
            users[index] = { ...users[index], ...userData };
            return Promise.resolve(users[index]);
        } catch (error) {
            logger.error(`Error updating user: ${error.message}`);
            return Promise.reject(error);
        }
    }

    static delete(id) {
        try {
            const index = users.findIndex(u => u.id === parseInt(id));
            if (index === -1) {
                return Promise.resolve(false);
            }
            users.splice(index, 1);
            return Promise.resolve(true);
        } catch (error) {
            logger.error(`Error deleting user: ${error.message}`);
            return Promise.reject(error);
        }
    }

    static getUsers() {
        try {
            return Promise.resolve([...users]);
        } catch (error) {
            logger.error(`Error getting users: ${error.message}`);
            return Promise.reject(error);
        }
    }
}

module.exports = User;