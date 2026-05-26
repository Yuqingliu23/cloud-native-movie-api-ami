const knexLib = require('knex');
const constants = require('./constants');

const knex = knexLib({
    client: 'mysql2',
    connection: {
        host: constants.DATABASE.HOST,
        user: constants.DATABASE.USER,
        password: constants.DATABASE.PASSWORD,
        database: constants.DATABASE.NAME,
        connectTimeout: constants.DATABASE.TIMEOUT
    },
});

const checkConnection = async () => {
    try {
        await knex.raw('SELECT 1');
        console.log('Database connection successful');
        return true;
    } catch (err) {
        console.error('Database connection failed:', err.message);
        return false;
    }
};

module.exports = {
    knex,
    checkConnection
};