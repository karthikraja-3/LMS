# LMS Backend (Node.js + Express + MongoDB)

## Setup
1. Copy `.env.example` to `.env` and update values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run server:
   ```bash
   npm run dev
   ```

## Email Configuration (Required for real-time alerts)
Add these values in `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASS=your_app_password
SMTP_FROM="LMS Alerts <your_email@example.com>"
```

If SMTP values are missing, notification emails are skipped.

## Core APIs
- `POST /api/auth/register` - Register student/teacher/instructor
- `POST /api/auth/login` - Login
- `GET /api/courses` - List courses
- `POST /api/courses` - Create course (teacher/instructor)
- `POST /api/courses/enroll` - Enroll student to course
- `POST /api/assessments` - Create assessment
- `POST /api/submissions` - Student submission
- `PUT /api/submissions/:id/grade` - Grade submission
- `GET /api/reports/student/me` - Student progress
- `GET /api/reports/course/:courseId` - Course report
- `POST /api/notifications/generate-reminders` - Create deadline reminders
