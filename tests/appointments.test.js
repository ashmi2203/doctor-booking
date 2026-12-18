const request = require('supertest');
const db = require('../db');
const app = require('../server');

jest.mock('../db', () => ({
  query: jest.fn(),
}));

describe('Appointment Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/book-slot books an available slot', async () => {
    // First query: conflict check returns empty
    db.query.mockResolvedValueOnce({ rows: [] });
    // Second query: insert returns new booking
    db.query.mockResolvedValueOnce({
      rows: [{ id: 10, patient_id: 1, doctor_id: 2, appointment_time: '2026-12-20T10:00:00Z' }],
    });

    const res = await request(app).post('/api/book-slot').send({
      patientId: 1,
      doctorId: 2,
      appointmentTime: '2026-12-20T10:00:00Z',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('Appointment booked successfully!');
    expect(res.body.booking.id).toBe(10);
  });

  test('POST /api/book-slot returns 409 when slot is already booked', async () => {
    // Conflict check finds an existing booking
    db.query.mockResolvedValueOnce({
      rows: [{ id: 9, doctor_id: 2, appointment_time: '2026-12-20T10:00:00Z', status: 'CONFIRMED' }],
    });

    const res = await request(app).post('/api/book-slot').send({
      patientId: 1,
      doctorId: 2,
      appointmentTime: '2026-12-20T10:00:00Z',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.error).toBe('Conflict! This doctor is already booked at that time slot.');
  });

  test('POST /api/book-slot fails when required fields are missing', async () => {
    const res = await request(app).post('/api/book-slot').send({
      patientId: 1,
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('patientId, doctorId, and appointmentTime are required.');
  });

  test('POST /api/book-slot returns 500 on database error', async () => {
    db.query.mockRejectedValueOnce(new Error('DB connection lost'));

    const res = await request(app).post('/api/book-slot').send({
      patientId: 1,
      doctorId: 2,
      appointmentTime: '2026-12-20T10:00:00Z',
    });

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe('DB connection lost');
  });
});