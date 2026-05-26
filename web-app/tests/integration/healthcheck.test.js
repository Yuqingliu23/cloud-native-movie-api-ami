const request = require('supertest');
require('dotenv').config();

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';

describe('Healthcheck Endpoint', () => {
  test('GET /V1/healthcheck - Should return OK status', async () => {
    const response = await request(API_BASE)
      .get('/v1/healthcheck');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'OK' });
  });
});