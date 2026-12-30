# LearnSpace — Smart Learning Platform

A role-based learning management system built with React, Express, PostgreSQL and Socket.IO.

## Features in this runnable MVP
- Student and teacher registration/login with hashed passwords and JWT authentication.
- Role-based course creation and student enrollment.
- Teacher assignment creation and student text submissions.
- Teacher announcements and student/teacher announcement feeds.
- Student attendance history and summary.
- Course-based real-time chat with Socket.IO.
- Dashboard statistics, weekly activity visualization, responsive layout and theme toggle.

## Requirements
- Node.js 18 or later
- PostgreSQL 14 or later
- npm

## 1. Create the database
In pgAdmin, create a database named `smart_learning_platform`. Then open Query Tool for that database and execute `backend/schema.sql`.

Or in psql:
```sql
CREATE DATABASE smart_learning_platform;
```
Then connect to it and run the contents of `backend/schema.sql`.

## 2. Configure and run backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env`, then set your PostgreSQL password and a private JWT secret in `DATABASE_URL` and `JWT_SECRET`.

Example (change YOUR_PASSWORD):
`DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smart_learning_platform`

Start backend:
```bash
npm run dev
```
API health check: http://localhost:5000/api/health

## 3. Run frontend (new terminal)
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` if you want to configure API/socket URLs (defaults are localhost:5000).

```bash
npm run dev
```
Open http://localhost:5173

## 4. Demo flow
1. Register a Teacher account.
2. Sign in as the teacher, create a course, then create an assignment and announcement.
3. Sign out and register a Student account.
4. Sign in as the student, enroll in the teacher's course from Discover courses, submit an assignment, and open Class Chat.
5. Open a second browser/incognito window and sign in as another user to test live chat.

## Important implementation notes
- The registration page allows selecting a role for a local demo. In a real deployment, teacher account creation must be restricted/verified by an administrator.
- Chat is real-time via Socket.IO. For production, add JWT verification to the Socket.IO handshake and verify course membership before joining rooms/sending messages.
- The dashboard weekly activity chart is illustrative sample data. Course, assignment and attendance counts come from PostgreSQL.
- Student attendance view is implemented; teacher attendance marking UI and grading workflow are not included in this MVP.
- Meetings, file upload, Google sign-in, fees, placements and external AI integrations are not implemented. Do not describe them as completed in an interview.
