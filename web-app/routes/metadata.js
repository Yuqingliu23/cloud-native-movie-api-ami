const express = require('express');
const router = express.Router();
const metadataController = require('../controllers/metadata.controller.js');

router.get('/', metadataController.getMetaData);

module.exports = router;