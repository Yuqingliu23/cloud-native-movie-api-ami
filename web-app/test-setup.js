// test-setup.js
require('dotenv').config({ path: '.env' });

// Global test setup
module.exports = async () => {
  console.log('\nGlobal test setup...');
  
  // Validate environment variables
  if (!process.env.API_BASE_URL) {
    throw new Error('Missing API_BASE_URL in environment variables');
  }
  
  // Add any other global setup code here that doesn't rely on Jest
};
