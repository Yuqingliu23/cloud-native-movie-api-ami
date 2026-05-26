const express = require('express');
const bodyParser = require('body-parser');
const routes = require('./routes');

const errorHandler = require('./middleware/error');
const { constants } = require('./config');
const logger = require('./utils/logger');
const metadataController = require('./controllers/metadata.controller');

require('dotenv').config({
    path: __dirname + '/.env'
});

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

// URL normalization
app.use((req, res, next) => {
    req.url = req.url.replace(/\/+/g, "/");
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    next();
});

// Routes
app.get('/', (req, res) => {
    res.send("Hello, Movie RESTful API");
});

// API routes
app.use('/v1', routes);

app.get("/v2/metadata", (req, res) => {
    metadataController.getMetaData(req, res);
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});
// Start server
const port = constants.PORT || 8080;
app.listen(port, () => {
    logger.info(`Server is running on port ${port}`);
});

module.exports = app;
