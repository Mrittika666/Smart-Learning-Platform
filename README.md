# LearnSpace – Smart Learning Platform

Live Demo: https://learnspace-frontend-rfw6.onrender.com

### An Integrated Digital Learning and Classroom Management Platform

LearnSpace is a full-stack web-based Smart Learning Platform designed to simplify and improve the digital education experience for teachers and students. It provides an integrated environment where teachers can manage courses, assignments, attendance, announcements, classroom discussions and live online meetings, while students can access their learning activities from a single platform.

The main objective of LearnSpace is to bring essential educational activities together in one organized, interactive and user-friendly digital environment.

Instead of depending on multiple applications for classroom management, communication and online learning, LearnSpace aims to provide a centralized solution that connects teachers and students.

---

## Table of Contents

1. About the Project
2. Project Objectives
3. Key Features
4. User Roles
5. Technology Stack
6. System Architecture
7. Project Structure
8. Database Management
9. Real-Time Communication
10. Live Online Meeting System
11. Authentication and Security
12. Installation and Setup
13. Environment Configuration
14. Running the Application
15. Future Enhancements
16. Project Status
17. Author

---

## 1. About the Project

LearnSpace is developed as a full-stack educational platform with separate interfaces and functionalities for teachers and students.

The platform focuses on three major areas:

- **Learning Management:** Managing courses, assignments, submissions and academic activities.
- **Classroom Communication:** Enabling announcements and real-time communication between teachers and students.
- **Online Education:** Providing live video meetings with audio, video and participant interaction.

The system follows a role-based approach, ensuring that teachers and students have access to the features relevant to their responsibilities.

The platform is designed with scalability and future expansion in mind, allowing additional educational and AI-powered features to be integrated later.

## 2. Project Objectives

The primary objectives of LearnSpace are:

- To create a centralized digital learning environment.
- To simplify course and classroom management.
- To improve communication between teachers and students.
- To provide an organized assignment submission and evaluation process.
- To maintain digital attendance records.
- To support live online classes through an integrated video meeting system.
- To provide a responsive and user-friendly interface.
- To develop a scalable foundation for future intelligent learning features.

## 3. Key Features

### 3.1 User Authentication and Role Management

- User registration and login.
- Separate teacher and student roles.
- Secure password hashing.
- JWT-based authentication.
- Protected application routes.
- Role-based access to platform features.

### 3.2 Dashboard

The dashboard provides an overview of the user's learning or teaching activities.

**Teacher Dashboard:**
- Overview of created courses.
- Student and classroom information.
- Assignment-related activities.
- Academic management access.

**Student Dashboard:**
- Overview of joined courses.
- Learning activity access.
- Assignment and classroom information.
- Quick access to important platform features.

### 3.3 Course and Classroom Management

Teachers can create and manage courses within the platform.

Features include:

- Creating new courses.
- Managing existing courses.
- Generating classroom join codes.
- Allowing students to join courses using join codes.
- Viewing enrolled students.
- Accessing classroom-related activities.

Students can join available classrooms using the codes provided by their teachers.

### 3.4 Assignment Management

The assignment module provides a digital workflow for creating, submitting and evaluating academic work.

**Teacher Features:**
- Create assignments.
- Provide assignment descriptions and deadlines.
- Manage assignment information.
- View student submissions.
- Review submitted work.
- Update submission status.

**Student Features:**
- View available assignments.
- Access assignment details.
- Submit assignment files.
- Track submission status.

### 3.5 Attendance Management

The attendance module helps maintain digital classroom attendance records.

- Teachers can manage student attendance.
- Attendance information is associated with classroom activities.
- Students can view their attendance information.
- Attendance records are maintained in the database.

### 3.6 Announcements

The announcement module allows teachers to communicate important classroom information.

- Teachers can publish announcements.
- Students can view announcements.
- Announcements help communicate updates, instructions and academic information.

### 3.7 Real-Time Class Chat

LearnSpace includes a real-time classroom communication system powered by Socket.IO.

Features include:

- Real-time message exchange.
- Course-based chat rooms.
- Teacher and student communication.
- Message sender information.
- Database-backed chat message storage.

Messages are broadcast to participants connected to the corresponding classroom.

### 3.8 LearnSpace Meet – Live Video Conferencing

LearnSpace includes its own integrated online meeting module, called **LearnSpace Meet**.

The objective is to provide a built-in online classroom experience without requiring users to leave the learning platform to access an external meeting application.

The meeting system uses LiveKit for real-time audio and video communication.

Features include:

- Teacher meeting creation.
- Meeting scheduling.
- Unique meeting codes.
- Student and teacher meeting access.
- Meeting access verification.
- Backend-generated LiveKit access tokens.
- Live video and audio communication.
- Participant management.
- Camera and microphone access.
- Dedicated meeting room interface.

The meeting infrastructure is designed to support further development of a complete online classroom experience.

---

## 4. User Roles

LearnSpace supports two primary user roles.

### Teacher

Teachers can:

- Register and log in.
- Create and manage courses.
- Share classroom join codes.
- View enrolled students.
- Create assignments.
- Review student submissions.
- Manage attendance.
- Publish announcements.
- Communicate through classroom chat.
- Create and schedule online meetings.
- Host live online classes.

### Student

Students can:

- Register and log in.
- Join classrooms using course codes.
- View enrolled courses.
- Access assignments.
- Submit academic work.
- Track assignment status.
- View attendance information.
- Read announcements.
- Participate in classroom chat.
- Join authorized online meetings.

---

## 5. Technology Stack

LearnSpace uses modern web development technologies.

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| JavaScript | Application logic |
| CSS3 | Styling and responsive layouts |
| Axios | HTTP communication with backend APIs |
| React Router | Client-side navigation |
| Lucide React | Interface icons |
| Recharts | Data visualization |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express.js | REST API development |
| PostgreSQL | Relational database |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Socket.IO | Real-time communication |
| Multer | File upload handling |
| LiveKit Server SDK | Video meeting token generation |

### Video Conferencing

| Technology | Purpose |
|---|---|
| LiveKit | Real-time audio and video infrastructure |
| LiveKit React Components | Video conferencing interface |
| Docker | Running the LiveKit server locally |

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman
- PostgreSQL
- Docker Desktop
- npm

---

## 6. System Architecture

LearnSpace follows a client-server architecture.

The frontend communicates with the backend through REST APIs. The backend processes requests, performs authentication and business logic, and interacts with the PostgreSQL database.

Socket.IO provides real-time classroom communication, while LiveKit handles real-time video and audio communication.

### Application Flow

```text
                 LEARNSPACE
                     |
          +----------+----------+
          |                     |
      FRONTEND               BACKEND
       React.js              Node.js
          |                  Express.js
          |                     |
          +----------+----------+
                     |
              API Communication
                     |
               PostgreSQL
                 Database

          Additional Services
          -------------------
          Socket.IO
          Real-Time Class Chat

          LiveKit
          Video & Audio Meetings
```

### Architecture Components

**Frontend Layer**

Responsible for the user interface, navigation, forms, dashboards and communication with backend APIs.

**Backend Layer**

Responsible for authentication, authorization, course management, assignments, attendance, announcements, chat and meeting-related operations.

**Database Layer**

Stores user information, classroom information, assignments, submissions, attendance, announcements, messages and meeting records.

**Real-Time Communication Layer**

Socket.IO handles classroom messaging, while LiveKit provides the infrastructure for live video and audio meetings.

---

## 7. Project Structure

```text
Smart-Learning-Platform/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roles.js
│   │   └── uploadMiddleware.js
│   │
│   ├── routes/
│   │   ├── apiRoutes.js
│   │   ├── authRoutes.js
│   │   └── meetingRoutes.js
│   │
│   ├── services/
│   │   └── livekitService.js
│   │
│   ├── uploads/
│   │
│   ├── .env.example
│   ├── package.json
│   ├── schema.sql
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── UI.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Announcements.jsx
│   │   │   ├── Assignments.jsx
│   │   │   ├── Attendance.jsx
│   │   │   ├── Auth.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── Courses.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Meet.jsx
│   │   │   └── MeetingRoom.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 8. Database Management

LearnSpace uses PostgreSQL as its relational database management system.

The database is responsible for maintaining structured academic and user information.

The database schema is maintained in:

`backend/schema.sql`

The backend connects to PostgreSQL using the `pg` package.

Database operations are performed through SQL queries from the backend.

The database supports the application's major modules, including:

- User authentication and profiles.
- Course and classroom management.
- Student enrollment.
- Assignment management.
- Assignment submissions.
- Attendance records.
- Announcements.
- Classroom chat messages.
- Online meeting information.

Foreign keys and relational database constraints help maintain data consistency between related records.

---

## 9. Real-Time Communication

LearnSpace uses Socket.IO to support real-time classroom messaging.

When a user connects to the application, the communication system allows users to join their respective course-based chat rooms.

When a message is sent:

1. The client sends the message to the backend.
2. The backend validates the message information.
3. The message is stored in PostgreSQL.
4. The backend retrieves the sender's information.
5. The message is broadcast to participants in the relevant classroom.

This allows teachers and students to communicate without manually refreshing the page.

---

## 10. Live Online Meeting System

LearnSpace Meet is an important component of the platform.

The meeting system integrates LiveKit with the Node.js backend and React frontend.

### Meeting Workflow

1. A teacher creates a meeting.
2. The meeting information is stored in PostgreSQL.
3. Authorized users can access the meeting.
4. The backend verifies meeting access.
5. The backend generates a LiveKit access token.
6. The frontend connects to the LiveKit room.
7. Participants can communicate through audio and video.

The LiveKit server is currently designed to run locally through Docker during development.

For production deployment, a publicly accessible LiveKit server with secure connectivity and appropriate network configuration will be required.

---

## 11. Authentication and Security

Security is an important consideration in LearnSpace.

The platform includes:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected backend routes.
- Role-based authorization.
- Server-side validation of meeting access.
- Environment variables for sensitive configuration.
- Separation of frontend and backend responsibilities.

Sensitive credentials and environment configuration files are excluded from Git using `.gitignore`.

The actual `.env` files must be configured separately for each deployment environment.

---

## 12. Installation and Setup

Follow these steps to run LearnSpace locally.

### Prerequisites

Install the following:

- Node.js and npm.
- PostgreSQL.
- Git.
- Docker Desktop (for the local LiveKit server).

### Step 1: Clone the Repository

```bash
git clone https://github.com/Mrittika666/Smart-Learning-Platform.git
```

Navigate into the project:

```bash
cd Smart-Learning-Platform
```

### Step 2: Configure the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE smart_learning_platform;
```

Configure the database credentials in the backend environment file.

Run the database schema from `backend/schema.sql` using PostgreSQL.

### Step 3: Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

Add the appropriate database, authentication and LiveKit configuration.

### Step 4: Configure the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `frontend/.env.example` as a reference.

Configure the frontend API URL according to the backend address.

### Step 5: Start the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local frontend URL displayed by Vite in the terminal.

---

## 13. Environment Configuration

The application uses environment variables to manage configuration and sensitive credentials.

The following files are provided as templates:

- `backend/.env.example`
- `frontend/.env.example`

Create the actual `.env` files locally and populate them according to the example files.

Never upload actual credentials, database passwords, JWT secrets or LiveKit API secrets to GitHub.

---

## 14. Running the Application

Once the backend, frontend, PostgreSQL database and required LiveKit infrastructure are running, users can access LearnSpace.

The application provides separate experiences for teachers and students.

Users can register, log in and access their respective dashboards and classroom features.

The backend also provides a health-check endpoint:

```text
GET /api/health
```

This endpoint checks backend availability and database connectivity.

---

## 15. Future Enhancements

LearnSpace is designed as an expandable platform. Future development plans include:

### AI-Powered Learning Assistant

- ChatGPT-style AI assistant.
- AI-powered academic question answering.
- Step-by-step explanations.
- Text summarization.
- AI-assisted study support.
- Conversation history and saved chats.

### Advanced Document Intelligence

- PDF and DOCX uploads.
- Document summarization.
- Question answering from uploaded documents.
- AI-powered study material analysis.

### Advanced Live Classroom Features

- Screen sharing.
- Meeting recording.
- Chat inside meetings.
- Participant controls.
- Meeting scheduling improvements.
- Enhanced video classroom experience.

### Additional Platform Improvements

- Advanced analytics and reporting.
- Improved attendance insights.
- Notifications and reminders.
- Enhanced student progress tracking.
- Production deployment and custom domain integration.

These are planned enhancements and are not all currently implemented.

---

## 16. Project Status

**Current development status: Core platform development completed; further enhancements and deployment are in progress.**

| Module | Status |
|---|---|
| User Authentication | Implemented |
| Teacher and Student Roles | Implemented |
| Dashboard | Implemented |
| Course Management | Implemented |
| Student Enrollment | Implemented |
| Assignment Management | Implemented |
| Assignment Submission | Implemented |
| Attendance Management | Implemented |
| Announcements | Implemented |
| Real-Time Class Chat | Implemented |
| LearnSpace Meet | Implemented |
| AI Learning Assistant | Planned |
| Advanced AI Document Analysis | Planned |
| Public Production Deployment | In Progress |

---

## 17. Author

**Developed by:** Mrittika

**Project Name:** Smart Learning Platform

**Application Name:** LearnSpace

**GitHub Repository:**

https://github.com/Mrittika666/Smart-Learning-Platform

---

## Conclusion

LearnSpace is an integrated Smart Learning Platform developed to bring classroom management, academic activities and real-time communication into a single digital environment.

By combining React.js, Node.js, Express.js, PostgreSQL, Socket.IO and LiveKit, the project establishes a foundation for interactive and scalable online education.

The long-term vision is to evolve LearnSpace into a comprehensive digital learning ecosystem that combines classroom management, live education, intelligent academic assistance and personalized learning experiences.
