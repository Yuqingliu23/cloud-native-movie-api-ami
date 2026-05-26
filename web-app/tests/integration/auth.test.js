const request = require('supertest');
require('dotenv').config();

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';

describe('Authentication Endpoints', () => {
  test('POST /v1/login - Successful login with correct credentials', async () => {
    const response = await request(API_BASE)
      .post('/v1/login')
      .send({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });

  test('POST /v1/login - Failed login with incorrect credentials', async () => {
    const response = await request(API_BASE)
      .post('/v1/login')
      .send({
        email: 'wrong@example.com',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'Invalid credentials');
  });
});