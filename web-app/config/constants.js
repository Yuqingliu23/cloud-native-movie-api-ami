require('dotenv').config({
    path: require('path').resolve(__dirname, '../.env')
});

const constants = {
    JWT: {
        SECRET: process.env.WEBAPP_SECRET_KEY || 'your-secret-key',
        EXPIRES_IN: '1h'
    },
    DATABASE: {
        HOST: process.env.DB_HOST,
        USER: process.env.DB_USER,
        PASSWORD: process.env.DB_PASSWORD,
        NAME: process.env.DB_NAME,
        TIMEOUT: 3500
    },
    PORT: process.env.PORT || 8080,
    NODE_ENV: process.env.NODE_ENV || 'development'
};

module.exports = constants;