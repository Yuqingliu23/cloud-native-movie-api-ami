const request = require('supertest');
require('dotenv').config();

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';
let authToken;

describe('Links Endpoints', () => {
  beforeAll(async () => {
    const loginRes = await request(API_BASE)
      .post('/v1/login')
      .send({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD
      });
    authToken = loginRes.body.token;
  });

  test('GET /v1/link/1 - Successfully get movie links', async () => {
    const response = await request(API_BASE)
      .get('/v1/link/1')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('movieId', 1);
    expect(response.body).toHaveProperty('imdbId');
    expect(response.body).toHaveProperty('tmdbId');
  });

  test('GET /v1/link/999999 - Handle non-existent movie links', async () => {
    const response = await request(API_BASE)
      .get('/v1/link/999999')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Movie not found');
  });
});
