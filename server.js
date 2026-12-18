// server.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key_123';
const PORT = process.env.PORT || 5000;

// -------------------------------------------------------------
// 1. REGISTER USER (PATIENT or DOCTOR)
// -------------------------------------------------------------
app.post('/api/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const normalizedRole = (role || 'PATIENT').toUpperCase();
    const newUser = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
      [name, email, hashedPassword, normalizedRole]
    );

    res.status(201).json({ message: 'Account created!', user: newUser.rows[0] });
  } catch (err) {
    res.status(400).json({ error: 'User registration failed or email already exists.' });
  }
});

// -------------------------------------------------------------
// 2. LOGIN USER
// -------------------------------------------------------------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const userQuery = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userQuery.rows.length === 0) {
      return res.status(400).json({ error: 'User not found' });
    }

    const user = userQuery.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// 3. BOOK APPOINTMENT (With Slot Conflict Prevention)
// -------------------------------------------------------------
app.post('/api/book-slot', async (req, res) => {
  const { patientId, doctorId, appointmentTime } = req.body;

  if (!patientId || !doctorId || !appointmentTime) {
    return res.status(400).json({ error: 'patientId, doctorId, and appointmentTime are required.' });
  }

  try {
    const conflictCheck = await db.query(
      'SELECT * FROM appointments WHERE doctor_id = $1 AND appointment_time = $2 AND status = $3',
      [doctorId, appointmentTime, 'CONFIRMED']
    );

    if (conflictCheck.rows.length > 0) {
      return res.status(409).json({ error: 'Conflict! This doctor is already booked at that time slot.' });
    }

    const newBooking = await db.query(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_time) VALUES ($1, $2, $3) RETURNING *',
      [patientId, doctorId, appointmentTime]
    );

    res.status(201).json({ message: 'Appointment booked successfully!', booking: newBooking.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// 4. AUTOMATED EMAIL REMINDERS (Runs every minute in background)
// -------------------------------------------------------------
if (process.env.NODE_ENV !== 'test') {
  cron.schedule('* * * * *', async () => {
    if (!process.env.DATABASE_URL) {
      return;
    }

    try {
      const upcomingBookings = await db.query(
        `SELECT a.appointment_time, u.email, u.name
         FROM appointments a
         JOIN users u ON a.patient_id = u.id
         WHERE a.status = 'CONFIRMED'
           AND a.appointment_time BETWEEN NOW() AND NOW() + INTERVAL '2 hours'`
      );

      if (upcomingBookings.rows.length > 0) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.ethereal.email',
          port: Number(process.env.SMTP_PORT) || 587,
          auth: {
            user: process.env.SMTP_USER || 'test_user',
            pass: process.env.SMTP_PASS || 'test_pass',
          },
        });

        for (const booking of upcomingBookings.rows) {
          console.log(`[REMINDER] Sending email reminder to ${booking.email} for session at ${booking.appointment_time}`);
        }
      }
    } catch (err) {
      console.error('Error running cron job:', err.message);
    }
  });
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;