const userService = require('../services/user.services');

const getUser = async (req, res, next) => {
    try {
        const userId = req.user.id; // From JWT token
        const user = await userService.getUserById(userId);
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const userId = req.user.id; // From JWT token
        const userData = req.body;
        const updatedUser = await userService.updateUser(userId, userData);
        res.status(200).json(updatedUser);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUser,
    updateUser
};