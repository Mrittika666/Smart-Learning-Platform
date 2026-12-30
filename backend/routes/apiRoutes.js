
const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roles');
const upload = require('../middleware/uploadMiddleware');
const crypto = require('crypto');

router.use(auth);

// GENERATE UNIQUE CLASSROOM CODE
async function generateClassroomCode() {
    for (let i = 0; i < 5; i++) {
        const code = crypto.randomBytes(4)
            .toString('hex')
            .toUpperCase();

        const existing = await db.query(
            'SELECT id FROM courses WHERE classroom_code = $1',
            [code]
        );

        if (!existing.rowCount) {
            return code;
        }
    }

    throw new Error('Could not generate a unique classroom code.');
}

// GET CURRENT USER
router.get('/me', (req, res) => {
    res.json({ user: req.user });
});

// GET COURSES
router.get('/courses', async (req, res, next) => {
    try {
        const q = req.user.role === 'teacher'
            ? `SELECT c.*, u.name AS teacher_name
               FROM courses c
               LEFT JOIN users u ON u.id = c.teacher_id
               WHERE c.teacher_id = $1 ORDER BY c.id DESC`
            : `SELECT c.*, u.name AS teacher_name
               FROM courses c
               JOIN enrollments e ON e.course_id = c.id
               LEFT JOIN users u ON u.id = c.teacher_id
               WHERE e.student_id = $1 ORDER BY c.id DESC`;

        const { rows } = await db.query(q, [req.user.id]);
        res.json(rows);
    } catch (e) {
        next(e);
    }
});

// GET STUDENTS JOINED IN TEACHER'S CLASSROOM
router.get(
    '/courses/:id/students',
    allow('teacher'),
    async (req, res, next) => {
        try {
            // Verify classroom ownership
            const classroom = await db.query(
                `SELECT id
                 FROM courses
                 WHERE id = $1 AND teacher_id = $2`,
                [req.params.id, req.user.id]
            );

            if (!classroom.rowCount) {
                return res.status(403).json({
                    message: 'You do not have access to this classroom.'
                });
            }

            // Get all enrolled students
            const { rows } = await db.query(
                `SELECT
                    u.id,
                    u.name,
                    u.email
                 FROM enrollments e
                 JOIN users u ON u.id = e.student_id
                 WHERE e.course_id = $1
                 ORDER BY u.name ASC`,
                [req.params.id]
            );

            res.json(rows);

        } catch (e) {
            next(e);
        }
    }
);

// CREATE CLASSROOM
router.post('/courses', allow('teacher'), async (req, res, next) => {
    try {
        const { title, description } = req.body;

        if (!title?.trim()) {
            return res.status(400).json({
                message: 'Classroom title is required'
            });
        }

        const classroomCode = await generateClassroomCode();

        const { rows } = await db.query(
            `INSERT INTO courses
             (title, description, teacher_id, classroom_code)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                title.trim(),
                description || '',
                req.user.id,
                classroomCode
            ]
        );

        res.status(201).json({
            message: 'Classroom created successfully',
            classroom: rows[0]
        });

    } catch (e) {
        next(e);
    }
});

// DISCOVER COURSES
router.get('/courses/discover', async (req, res, next) => {
    try {
        const { rows } = await db.query(
            `SELECT c.*, u.name AS teacher_name
             FROM courses c
             LEFT JOIN users u ON u.id = c.teacher_id
             WHERE NOT EXISTS (
                 SELECT 1 FROM enrollments e
                 WHERE e.course_id = c.id AND e.student_id = $1
             )
             ORDER BY c.id DESC`,
            [req.user.id]
        );

        res.json(rows);
    } catch (e) {
        next(e);
    }
});

// ENROLL IN COURSE
// JOIN CLASSROOM USING CLASSROOM CODE
router.post(
    '/classrooms/join',
    allow('student'),
    async (req, res, next) => {
        try {
            const code = req.body.classroom_code?.trim().toUpperCase();

            if (!code) {
                return res.status(400).json({
                    message: 'Please enter a classroom code.'
                });
            }

            const classroom = await db.query(
                `SELECT c.id, c.title, c.description,
                        c.classroom_code,
                        u.name AS teacher_name
                 FROM courses c
                 LEFT JOIN users u ON u.id = c.teacher_id
                 WHERE UPPER(c.classroom_code) = $1`,
                [code]
            );

            if (!classroom.rowCount) {
                return res.status(404).json({
                    message: 'Invalid classroom code.'
                });
            }

            const course = classroom.rows[0];

            const enrolled = await db.query(
                `INSERT INTO enrollments (course_id, student_id)
                 VALUES ($1, $2)
                 ON CONFLICT (course_id, student_id) DO NOTHING
                 RETURNING id`,
                [course.id, req.user.id]
            );

            if (!enrolled.rowCount) {
                return res.status(409).json({
                    message: 'You have already joined this classroom.'
                });
            }

            res.status(201).json({
                message: 'Successfully joined classroom!',
                classroom: course
            });

        } catch (e) {
            next(e);
        }
    }
);

// GET ASSIGNMENTS

router.get('/assignments', async (req, res, next) => {
    try {
        const q = req.user.role === 'teacher'
            ? `SELECT a.*, c.title AS course_title
               FROM assignments a
               JOIN courses c ON c.id = a.course_id
               WHERE c.teacher_id = $1
               ORDER BY a.due_date`
            : `SELECT
                    a.*,
                    c.title AS course_title,
                    s.status AS submission_status,
                    s.submitted_at
               FROM assignments a
               JOIN courses c ON c.id = a.course_id
               JOIN enrollments e ON e.course_id = c.id
               LEFT JOIN submissions s
                    ON s.assignment_id = a.id
                    AND s.student_id = $1
               WHERE e.student_id = $1
               ORDER BY a.due_date`;

        const { rows } = await db.query(q, [req.user.id]);
        res.json(rows);
    } catch (e) {
        next(e);
    }
});


// CREATE ASSIGNMENT
router.post('/assignments', allow('teacher'), async (req, res, next) => {
    try {
        const { course_id, title, description, due_date } = req.body;

        const owned = await db.query(
            'SELECT id FROM courses WHERE id=$1 AND teacher_id=$2',
            [course_id, req.user.id]
        );

        if (!owned.rowCount) {
            return res.status(403).json({
                message: 'Select one of your courses'
            });
        }

        const { rows } = await db.query(
            'INSERT INTO assignments(course_id,title,description,due_date) VALUES($1,$2,$3,$4) RETURNING *',
            [course_id, title, description || '', due_date || null]
        );

        res.status(201).json(rows[0]);
    } catch (e) {
        next(e);
    }
});

// SUBMIT ASSIGNMENT WITH TEXT OR FILE
router.post(
    '/assignments/:id/submit',
    allow('student'),
    upload.single('file'),
    async (req, res, next) => {
        try {
            const { answer } = req.body;
            const file = req.file;

            if (!answer?.trim() && !file) {
                return res.status(400).json({
                    message: 'Please provide an answer or upload a file.'
                });
            }

            // Verify that student is enrolled in the assignment course
            const assignment = await db.query(
                `SELECT a.id
                 FROM assignments a
                 JOIN enrollments e ON e.course_id = a.course_id
                 WHERE a.id = $1 AND e.student_id = $2`,
                [req.params.id, req.user.id]
            );

            if (!assignment.rowCount) {
                return res.status(403).json({
                    message: 'You are not enrolled in this assignment course.'
                });
            }

            const { rows } = await db.query(
                `INSERT INTO submissions
                 (assignment_id, student_id, answer, file_path, file_name)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (assignment_id, student_id)
                 DO UPDATE SET
                    answer = EXCLUDED.answer,
                    file_path = EXCLUDED.file_path,
                    file_name = EXCLUDED.file_name,
                    submitted_at = NOW()
                 RETURNING *`,
                [
                    req.params.id,
                    req.user.id,
                    answer || '',
                    file ? `/uploads/${file.filename}` : null,
                    file ? file.originalname : null
                ]
            );

            res.status(201).json(rows[0]);
        } catch (e) {
            next(e);
        }
    }
);

// GET STUDENT SUBMISSIONS FOR A TEACHER
router.get(
    '/assignments/:id/submissions',
    allow('teacher'),
    async (req, res, next) => {
        try {
            // Check that this assignment belongs to the logged-in teacher
            const assignment = await db.query(
                `SELECT a.id
                 FROM assignments a
                 JOIN courses c ON c.id = a.course_id
                 WHERE a.id = $1 AND c.teacher_id = $2`,
                [req.params.id, req.user.id]
            );

            if (!assignment.rowCount) {
                return res.status(403).json({
                    message: 'You do not have access to this assignment.'
                });
            }

            // Get all student submissions
            const { rows } = await db.query(
                `SELECT
                    s.id,
                    s.assignment_id,
                    s.student_id,
                    s.answer,
                    s.file_path,
                    s.file_name,
                    s.submitted_at,
                    u.name AS student_name,
                    u.email AS student_email
                 FROM submissions s
                 JOIN users u ON u.id = s.student_id
                 WHERE s.assignment_id = $1
                 ORDER BY s.submitted_at DESC`,
                [req.params.id]
            );

            res.json(rows);
        } catch (e) {
            next(e);
        }
    }
);

// GET STUDENT SUBMISSIONS
router.get(
    '/assignments/:id/submissions',
    allow('teacher'),
    async (req, res, next) => {
        try {
            const { rows } = await db.query(
                `SELECT
                    s.id,
                    s.answer,
                    s.file_path,
                    s.file_name,
                    s.submitted_at,
                    u.name AS student_name,
                    u.email AS student_email
                 FROM submissions s
                 JOIN users u ON u.id = s.student_id
                 JOIN assignments a ON a.id = s.assignment_id
                 JOIN courses c ON c.id = a.course_id
                 WHERE a.id = $1
                 AND c.teacher_id = $2
                 ORDER BY s.submitted_at DESC`,
                [req.params.id, req.user.id]
            );

            res.json(rows);
        } catch (e) {
            next(e);
        }
    }
);


// MARK STUDENT SUBMISSION AS DONE
router.patch(
    '/submissions/:id/done',
    allow('teacher'),
    async (req, res, next) => {
        try {
            const { rows } = await db.query(
                `UPDATE submissions s
                 SET status = 'Done'
                 FROM assignments a
                 JOIN courses c ON c.id = a.course_id
                 WHERE s.assignment_id = a.id
                 AND s.id = $1
                 AND c.teacher_id = $2
                 RETURNING s.*`,
                [req.params.id, req.user.id]
            );

            if (!rows.length) {
                return res.status(404).json({
                    message: 'Submission not found.'
                });
            }

            res.json({
                message: 'Submission marked as done.',
                submission: rows[0]
            });
        } catch (e) {
            next(e);
        }
    }
);


// GET ANNOUNCEMENTS
router.get('/announcements', async (req, res, next) => {
    try {
        const q = req.user.role === 'teacher'
            ? `SELECT a.*, c.title AS course_title
               FROM announcements a
               JOIN courses c ON c.id = a.course_id
               WHERE c.teacher_id = $1
               OR EXISTS (
                   SELECT 1 FROM enrollments e
                   WHERE e.course_id = c.id AND e.student_id = $1
               )
               ORDER BY a.created_at DESC`
            : `SELECT a.*, c.title AS course_title
               FROM announcements a
               JOIN courses c ON c.id = a.course_id
               JOIN enrollments e ON e.course_id = c.id
               WHERE e.student_id = $1
               ORDER BY a.created_at DESC`;

        const { rows } = await db.query(q, [req.user.id]);
        res.json(rows);
    } catch (e) {
        next(e);
    }
});

// CREATE ANNOUNCEMENT
router.post('/announcements', allow('teacher'), async (req, res, next) => {
    try {
        const { course_id, title, message } = req.body;

        const own = await db.query(
            'SELECT id FROM courses WHERE id=$1 AND teacher_id=$2',
            [course_id, req.user.id]
        );

        if (!own.rowCount) {
            return res.status(403).json({
                message: 'Not your course'
            });
        }

        const { rows } = await db.query(
            'INSERT INTO announcements(course_id,teacher_id,title,message) VALUES($1,$2,$3,$4) RETURNING *',
            [course_id, req.user.id, title, message]
        );

        res.status(201).json(rows[0]);
    } catch (e) {
        next(e);
    }
});

// GET ATTENDANCE
router.get('/attendance', async (req, res, next) => {
    try {
        const { rows } = await db.query(
            'SELECT a.*,c.title AS course_title FROM attendance a JOIN courses c ON c.id=a.course_id WHERE a.student_id=$1 ORDER BY class_date DESC',
            [req.user.id]
        );

        res.json(rows);
    } catch (e) {
        next(e);
    }
});

// MARK ATTENDANCE
router.post('/attendance', allow('teacher'), async (req, res, next) => {
    try {
        const { course_id, student_id, class_date, status } = req.body;

        const own = await db.query(
            'SELECT id FROM courses WHERE id=$1 AND teacher_id=$2',
            [course_id, req.user.id]
        );

        if (!own.rowCount) {
            return res.status(403).json({
                message: 'Not your course'
            });
        }

        const { rows } = await db.query(
            `INSERT INTO attendance(course_id,student_id,class_date,status)
             VALUES($1,$2,$3,$4)
             ON CONFLICT(course_id,student_id,class_date)
             DO UPDATE SET status=EXCLUDED.status
             RETURNING *`,
            [course_id, student_id, class_date, status]
        );

        res.status(201).json(rows[0]);
    } catch (e) {
        next(e);
    }
});

// DASHBOARD STATS
router.get('/stats', async (req, res, next) => {
    try {
        const courses = req.user.role === 'teacher'
            ? await db.query(
                'SELECT COUNT(*)::int count FROM courses WHERE teacher_id=$1',
                [req.user.id]
            )
            : await db.query(
                'SELECT COUNT(*)::int count FROM enrollments WHERE student_id=$1',
                [req.user.id]
            );

        const assignments = await db.query(
            req.user.role === 'teacher'
                ? 'SELECT COUNT(*)::int count FROM assignments a JOIN courses c ON c.id=a.course_id WHERE c.teacher_id=$1'
                : 'SELECT COUNT(*)::int count FROM assignments a JOIN courses c ON c.id=a.course_id JOIN enrollments e ON e.course_id=c.id WHERE e.student_id=$1',
            [req.user.id]
        );

        const attendance = req.user.role === 'student'
            ? await db.query(
                "SELECT COUNT(*) FILTER(WHERE status='present')::int present, COUNT(*)::int total FROM attendance WHERE student_id=$1",
                [req.user.id]
            )
            : { rows: [{ present: 0, total: 0 }] };

        res.json({
            courses: courses.rows[0].count,
            assignments: assignments.rows[0].count,
            present: attendance.rows[0].present,
            totalAttendance: attendance.rows[0].total
        });
    } catch (e) {
        next(e);
    }
});

// GET CHAT MESSAGES
router.get('/chat/:courseId', async (req, res, next) => {
    try {
        const { rows } = await db.query(
            `SELECT m.id, m.message, m.created_at,
                    u.name AS sender_name, u.id AS sender_id
             FROM chat_messages m
             JOIN users u ON u.id = m.sender_id
             WHERE m.course_id = $1
             ORDER BY m.created_at ASC LIMIT 100`,
            [req.params.courseId]
        );

        res.json(rows);
    } catch (e) {
        next(e);
    }
});

module.exports = router;
