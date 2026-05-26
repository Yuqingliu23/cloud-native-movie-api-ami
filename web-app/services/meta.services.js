const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');
const axios = require('axios');

class MetaService {
    constructor() {
        this.metadata = null;
        this.initializationPromise = this.initialize().catch(error => {
            logger.error('Metadata initialization failed:', error.message);
            this.metadata = {}; // Prevent metadata from being null
        });
    }

    async initialize() {
        try {
            const awsInstanceId = await this.getMetadataV1('instance-id');
            const awsAvailabilityZoneId = await this.getMetadataV1('placement/availability-zone-id');
            logger.info(`AWS Instance ID: ${awsInstanceId}`);
            logger.info(`AWS Availability Zone ID: ${awsAvailabilityZoneId}`);
            this.metadata = { 
                aws_instance_id: awsInstanceId, 
                aws_availability_zone_id: awsAvailabilityZoneId 
            };
        } catch (error) {
            logger.error(`Error initializing metadata: ${error.message}`);
            throw new ApiError(500, 'Failed to initialize metadata');
        }
    }

    async getMetadataV1(path) {
        const url = `http://169.254.169.254/latest/meta-data/${path}`;
        try {
            const response = await axios.get(url, { timeout: 2000 });
            return response.data;
        } catch (error) {
            logger.error(`Failed to fetch metadata IMDSv1: ${error.message}`);
            return null; // Return null instead of throwing
        }
    }

    async getMetaData() {
        await this.initializationPromise;
        if (!this.metadata) {
            throw new ApiError(500, 'Metadata not initialized');
        }
        return this.metadata;
    }
}

module.exports = new MetaService();