<div align="center">

# 🩺 CarePulse — Doctor Appointment Booking Application

**A full-stack healthcare scheduling platform for booking appointments, checking slot availability, and sending automated reminders.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-00B4D8?style=for-the-badge&logo=render&logoColor=white)](https://doctor-booking-2.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-doctor--booking-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/ashmi2203/doctor-booking)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit_Site-8A2BE2?style=for-the-badge&logo=vercel&logoColor=white)](https://portfolio-anhimf3em-ashmi7.vercel.app/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/ashmi-patil-661008415)

<br />

<img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
<img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" />
<img src="https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=flat-square&logo=render&logoColor=black" />

</div>

---

## 🌐 Live Preview
Try the deployed application here: **[https://doctor-booking-2.onrender.com](https://doctor-booking-2.onrender.com)**

*(Note: Because this app runs on Render's free tier, the server may take 30–50 seconds to wake up on the first load.)*

---

## ✨ Key Features
- **Secure Authentication:** User registration and login powered by **bcryptjs** password hashing and **JWT** (JSON Web Token) authentication.
- **Conflict-Checked Slot Booking:** Real-time availability validation prevents double-booking of doctor time slots.
- **Automated Email Reminders:** Scheduled background jobs using **node-cron** and **Nodemailer** send timely appointment reminders.
- **INR Pricing Support:** Built with Indian Rupee (₹) consultation pricing conventions.
- **Responsive Interface:** Clean, mobile-friendly UI for booking and managing appointments.

---

## 🛠️ Tech Stack

### Frontend
<p align="left">
  <img src="https://skillicons.dev/icons?i=html,css,js" />
</p>

### Backend & Database
<p align="left">
  <img src="https://skillicons.dev/icons?i=nodejs,express,postgres,supabase" />
</p>

- **Security & Auth:** `bcryptjs`, `jsonwebtoken` (JWT)
- **Scheduling & Notifications:** `node-cron`, `nodemailer`
- **Hosting:** Render (Backend & Web App) + Supabase (PostgreSQL Database)

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new patient/user account |
| `POST` | `/api/login` | Authenticate user and issue a JWT token |
| `POST` | `/api/book-slot` | Book an appointment slot with conflict checking |

---

## 💻 Local Setup

```bash
# 1. Clone the repository
git clone [https://github.com/ashmi2203/doctor-booking.git](https://github.com/ashmi2203/doctor-booking.git)

# 2. Navigate into the project directory
cd doctor-booking

# 3. Install dependencies
npm install

# 4. Create a .env file in the root directory and configure:
# DATABASE_URL=your_supabase_postgres_connection_string
# JWT_SECRET=your_secret_key
# EMAIL_USER=your_email
# EMAIL_PASS=your_app_password
# PORT=5000

# 5. Start the server
npm start
