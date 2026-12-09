# HireSphere
### Connecting Talent with Opportunity

## About The Project

HireSphere is a MERN Stack-based Job Recruitment and Applicant Tracking System (ATS) designed to simplify and streamline the recruitment process.

It connects job seekers with recruiters through a centralized platform where candidates can explore job opportunities, recruiters can manage hiring activities, and administrators can monitor the overall platform.

The platform provides separate dashboards and role-based functionalities for Admin, Recruiter, and Candidate.

---

## Live Demo

**Frontend (Vercel):**  
https://frontend-eight-omega-ope0zh0bqv.vercel.app/api

**Backend (Render):**  
https://hiresphere-mern-ats-main-project.onrender.com

**GitHub Repository:**  
https://github.com/Navdeep-Kaur1307/Job-Portal

---

## Features

### 1. Candidate Module

- Candidate Registration and Login
- Email OTP Verification
- Forgot Password and Reset Password
- Browse Available Jobs
- Search and Filter Jobs
- View Job Details
- Apply for Jobs
- Save Favourite Jobs
- Manage Candidate Profile
- Upload Resume
- Track Job Applications
- View Interview Details
- Receive Notifications

### 2. Recruiter Module

- Recruiter Dashboard
- Manage Company Profile
- Create and Post Jobs
- Edit and Manage Job Listings
- View Job Applicants
- Review Candidate Applications
- Manage Interviews
- Evaluate Candidates
- Track Recruitment Activities

### 3. Admin Module

- Admin Dashboard
- Manage Users
- Manage Companies
- Manage Job Listings
- View Platform Analytics
- Monitor Recruitment Activities
- Manage Platform Data

### 4. Additional Features

- JWT Authentication
- Password Hashing using bcryptjs
- Role-Based Authorization
- MongoDB Atlas Integration
- RESTful API Architecture
- Real-Time Notifications using Socket.IO
- Resume Upload
- Profile Image Upload
- Email Verification Services
- Responsive User Interface

---

## Technologies Used

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router DOM
- Axios
- Lucide React
- Recharts
- Socket.IO Client

### Backend

- Node.js
- Express.js
- REST APIs
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs
- Multer
- Nodemailer
- Express Validator

### Database

- MongoDB Atlas
- Mongoose

### Deployment

- Vercel – Frontend Hosting
- Render – Backend Hosting

### Version Control

- Git
- GitHub

---

## Project Structure

```text
HireSphere/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── socket.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── utils/
│   │
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles/
│   │
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas Account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Navdeep-Kaur1307/Job-Portal.git
```

### 2. Navigate to the Project

```bash
cd Job-Portal
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_EMAIL=your_smtp_email
SMTP_PASSWORD=your_smtp_password
EMAIL_FROM=your_verified_sender_email
EMAIL_FROM_NAME=HireSphere
```

Add valid credentials for your own services. Never upload the `.env` file to GitHub.

Start the backend server:

```bash
npm start
```

Backend runs at:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## Deployment Configuration

### Frontend – Vercel

- Import the GitHub repository into Vercel.
- Set the Root Directory to `frontend`.
- Configure the environment variable:

```env
VITE_API_URL=https://YOUR-BACKEND-URL.onrender.com/api
VITE_SOCKET_URL=https://YOUR-BACKEND-URL.onrender.com
```

- Deploy the project.

### Backend – Render

- Connect the GitHub repository to Render.
- Set the Root Directory to `backend`.
- Build Command:

```bash
npm install
```

- Start Command:

```bash
npm start
```

Configure the backend environment variables in Render:

- PORT
- MONGO_URI
- JWT_SECRET
- FRONTEND_URL
- SMTP_HOST
- SMTP_PORT
- SMTP_EMAIL
- SMTP_PASSWORD
- EMAIL_FROM
- EMAIL_FROM_NAME

Set `FRONTEND_URL` to your deployed Vercel URL.

---

## API Health Check

The backend provides a health-check endpoint:

```text
GET /
```

Successful response:

```json
{
  "success": true,
  "message": "HireSphere API is running"
}
```

---

## Project Objective

The main objective of HireSphere is to make the recruitment process easier, faster, and more organized.

It provides a common platform for candidates, recruiters, and administrators to manage the complete hiring workflow efficiently.

---

## Future Enhancements

- Advanced Resume Screening
- AI-Based Candidate Matching
- Advanced Recruitment Analytics
- Improved Interview Scheduling
- Enhanced Reporting System

---

## Author

**HireSphere**

Connecting Talent with Opportunity.

GitHub: https://github.com/Navdeep-Kaur1307

---

## License

This project is developed for educational and portfolio purposes.