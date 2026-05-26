const request = require('supertest');
require('dotenv').config();

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';
let authToken;

describe('Movie Endpoints', () => {
  beforeAll(async () => {
    const loginRes = await request(API_BASE)
      .post('/v1/login')
      .send({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD
      });
    authToken = loginRes.body.token;
  });

  test('GET /v1/movie/1 - Successfully get movie details by path parameter', async () => {
    const response = await request(API_BASE)
      .get('/v1/movie/1')
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('movieId', 1);
    expect(response.body).toHaveProperty('title');
    expect(Array.isArray(response.body.genres)).toBe(true);
  });

  test('GET /v1/movie?id=1 - Successfully get movie details by query parameter', async () => {
    const response = await request(API_BASE)
      .get('/v1/movie?id=1')
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('movieId', 1);
    expect(response.body).toHaveProperty('title');
    expect(Array.isArray(response.body.genres)).toBe(true);
  });

  test('GET /v1/movie/999999 - Handle non-existent movie', async () => {
    const response = await request(API_BASE)
      .get('/v1/movie/999999')
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Movie not found');
  });

  test('GET /v1/movie/1 - Unauthorized access without token', async () => {
    const response = await request(API_BASE)
      .get('/v1/movie/1');
    
    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty('movieId');
    expect(response.body).not.toHaveProperty('title');
  });
});
