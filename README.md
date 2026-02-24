# Learning Management System (MERN)

Role-based Learning Management System with Student, Teacher, and Instructor workflows.

## Project Structure
- `backend` - Node.js + Express + MongoDB API
- `frontend` - React (JavaScript) client

## 1. Backend Setup
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

## 2. Frontend Setup
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs at Vite default URL (usually `http://localhost:5173`).

## 3. MongoDB
Ensure MongoDB is running locally (or update `backend/.env` with Atlas URI):
- `MONGODB_URI=mongodb://127.0.0.1:27017/lms_db`

## Roles Supported
- Student
- Teacher
- Instructor

## Key Features
- Role-based authentication and authorization
- Course creation, listing, and student enrollment
- Learning content upload and course-wise organization
- Assessment creation with deadlines
- Student submissions and grading
- Notifications and deadline alerts
- Student/course progress reporting
