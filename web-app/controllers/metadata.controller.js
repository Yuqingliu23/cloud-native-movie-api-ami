const metaService = require('../services/meta.services.js');
const logger = require('../utils/logger');

const getMetaData = async (req, res) => {
    try {
       res.json(await metaService.getMetaData());
    } catch (error) {
        logger.error(`Error getting metadata: ${error.message}`);
        res.status(500).send();}
};

module.exports = {
    getMetaData
};