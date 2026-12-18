const request = require('supertest');
const bcrypt = require('bcryptjs');
const db = require('../db');
const app = require('../server');

jest.mock('../db', () => ({
  query: jest.fn(),
}));

describe('Auth Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/register creates a new patient account', async () => {
    db.query.mockResolvedValueOnce({
      rows: [{ id: 1, name: 'Ashmi', email: 'ashmi@test.com', role: 'PATIENT' }],
    });

    const res = await request(app).post('/api/register').send({
      name: 'Ashmi',
      email: 'ashmi@test.com',
      password: 'password123',
      role: 'patient',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('Account created!');
    expect(res.body.user.role).toBe('PATIENT');
  });

  test('POST /api/register fails when required fields are missing', async () => {
    const res = await request(app).post('/api/register').send({
      email: 'ashmi@test.com',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Name, email, and password are required.');
  });

  test('POST /api/register returns 400 when email already exists', async () => {
    db.query.mockRejectedValueOnce(new Error('duplicate key'));

    const res = await request(app).post('/api/register').send({
      name: 'Ashmi',
      email: 'ashmi@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('User registration failed or email already exists.');
  });

  test('POST /api/login returns JWT token with valid credentials', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    db.query.mockResolvedValueOnce({
      rows: [{ id: 1, name: 'Ashmi', email: 'ashmi@test.com', password: hashedPassword, role: 'PATIENT' }],
    });

    const res = await request(app).post('/api/login').send({
      email: 'ashmi@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Login successful!');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('PATIENT');
  });

  test('POST /api/login fails when user is not found', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).post('/api/login').send({
      email: 'nobody@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('User not found');
  });

  test('POST /api/login fails with wrong password', async () => {
    const hashedPassword = await bcrypt.hash('correctpassword', 10);
    db.query.mockResolvedValueOnce({
      rows: [{ id: 1, name: 'Ashmi', email: 'ashmi@test.com', password: hashedPassword, role: 'PATIENT' }],
    });

    const res = await request(app).post('/api/login').send({
      email: 'ashmi@test.com',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Invalid credentials');
  });
});