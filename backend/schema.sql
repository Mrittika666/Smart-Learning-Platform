-- =========================================
-- LEARNSPACE - PRODUCTION DATABASE SCHEMA
-- =========================================

-- USERS
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('student', 'teacher')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- COURSES / CLASSROOMS
CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    teacher_id INTEGER
        REFERENCES users(id) ON DELETE SET NULL,
    classroom_code VARCHAR(50) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ENROLLMENTS
CREATE TABLE IF NOT EXISTS enrollments (
    id SERIAL PRIMARY KEY,
    course_id INTEGER
        REFERENCES courses(id) ON DELETE CASCADE,
    student_id INTEGER
        REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(course_id, student_id)
);

-- ASSIGNMENTS
CREATE TABLE IF NOT EXISTS assignments (
    id SERIAL PRIMARY KEY,
    course_id INTEGER
        REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ASSIGNMENT SUBMISSIONS
CREATE TABLE IF NOT EXISTS submissions (
    id SERIAL PRIMARY KEY,
    assignment_id INTEGER
        REFERENCES assignments(id) ON DELETE CASCADE,
    student_id INTEGER
        REFERENCES users(id) ON DELETE CASCADE,
    answer TEXT NOT NULL,
    file_path TEXT,
    file_name TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(assignment_id, student_id)
);

-- ATTENDANCE
CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    course_id INTEGER
        REFERENCES courses(id) ON DELETE CASCADE,
    student_id INTEGER
        REFERENCES users(id) ON DELETE CASCADE,
    class_date DATE NOT NULL,
    status VARCHAR(15) NOT NULL
        CHECK (status IN ('present', 'absent')),
    UNIQUE(course_id, student_id, class_date)
);

-- ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS announcements (
    id SERIAL PRIMARY KEY,
    course_id INTEGER
        REFERENCES courses(id) ON DELETE CASCADE,
    teacher_id INTEGER
        REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CHAT MESSAGES
CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    course_id INTEGER
        REFERENCES courses(id) ON DELETE CASCADE,
    sender_id INTEGER
        REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LIVE MEETINGS
CREATE TABLE IF NOT EXISTS meetings (
    id SERIAL PRIMARY KEY,
    meeting_code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    host_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL
        REFERENCES courses(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_enrollments_student
    ON enrollments(student_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_course
    ON enrollments(course_id);

CREATE INDEX IF NOT EXISTS idx_assignments_course
    ON assignments(course_id);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment
    ON submissions(assignment_id);

CREATE INDEX IF NOT EXISTS idx_submissions_student
    ON submissions(student_id);

CREATE INDEX IF NOT EXISTS idx_attendance_course
    ON attendance(course_id, class_date);

CREATE INDEX IF NOT EXISTS idx_announcements_course
    ON announcements(course_id, created_at);

CREATE INDEX IF NOT EXISTS idx_chat_course
    ON chat_messages(course_id, created_at);

CREATE INDEX IF NOT EXISTS idx_meetings_host
    ON meetings(host_id, created_at);

CREATE INDEX IF NOT EXISTS idx_meetings_course
    ON meetings(course_id, created_at);