const request = require('supertest');
require('dotenv').config();

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';
let authToken;

describe('Ratings Endpoints', () => {
  beforeAll(async () => {
    const loginRes = await request(API_BASE)
      .post('/v1/login')
      .send({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD
      });
    authToken = loginRes.body.token;
  });

  test('GET /v1/rating/1 - Successfully get movie ratings', async () => {
    const response = await request(API_BASE)
      .get('/v1/rating/1')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('movieId', 1);
    expect(response.body).toHaveProperty('average_rating');
    expect(typeof response.body.average_rating).toBe('number');
  });

  test('GET /v1/rating/999999 - Handle non-existent movie ratings', async () => {
    const response = await request(API_BASE)
      .get('/v1/rating/999999')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'No ratings found for this movie');
  });
});