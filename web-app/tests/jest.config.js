module.exports = {
    testEnvironment: 'jest-environment-node',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    testMatch: ['**/integration/**/*.test.js'],
    verbose: true,
    globalSetup: '<rootDir>/../test-setup.js',
  };