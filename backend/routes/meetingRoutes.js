
const router = require('express').Router();
const crypto = require('crypto');

const db = require('../config/db');
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roles');
const {
    createParticipantToken
} = require('../services/livekitService');

router.use(auth);

// GENERATE UNIQUE MEETING CODE
async function generateMeetingCode() {
    for (let i = 0; i < 10; i++) {
        const code = crypto.randomBytes(5)
            .toString('hex')
            .toUpperCase();

        const existing = await db.query(
            'SELECT id FROM meetings WHERE meeting_code = $1',
            [code]
        );

        if (!existing.rowCount) return code;
    }

    throw new Error('Could not generate a unique meeting code.');
}

// CREATE MEETING
router.post('/', allow('teacher'), async (req, res, next) => {
    try {
        const { title, course_id, scheduled_at } = req.body;

        if (!title?.trim() || !course_id) {
            return res.status(400).json({
                message: 'Meeting title and classroom are required.'
            });
        }

        const classroom = await db.query(
            `SELECT id FROM courses
             WHERE id = $1 AND teacher_id = $2`,
            [course_id, req.user.id]
        );

        if (!classroom.rowCount) {
            return res.status(403).json({
                message: 'You can only create meetings in your own classrooms.'
            });
        }

        let meetingDate = null;

        if (scheduled_at) {
            meetingDate = new Date(scheduled_at);

            if (Number.isNaN(meetingDate.getTime())) {
                return res.status(400).json({
                    message: 'Invalid meeting date.'
                });
            }

            if (meetingDate.getTime() <= Date.now()) {
                return res.status(400).json({
                    message: 'Scheduled meeting time must be in the future.'
                });
            }
        }

        const meetingCode = await generateMeetingCode();
        const isInstant = !meetingDate;


        const { rows } = await db.query(
            `INSERT INTO meetings
     (
        meeting_code,
        title,
        host_id,
        course_id,
        status,
        scheduled_at,
        started_at
     )
     VALUES (
        $1, $2, $3, $4, $5, $6,
        CASE WHEN $7::BOOLEAN = TRUE
             THEN NOW()
             ELSE NULL
        END
     )
     RETURNING *`,
            [
                meetingCode,
                title.trim(),
                req.user.id,
                course_id,
                isInstant ? 'live' : 'scheduled',
                meetingDate,
                isInstant
            ]
        );


        res.status(201).json({
            message: 'Meeting created successfully.',
            meeting: rows[0]
        });

    } catch (error) {
        next(error);
    }
});

// GET AUTHORIZED MEETINGS
router.get('/', async (req, res, next) => {
    try {
        const query = req.user.role === 'teacher'
            ? `SELECT m.*, c.title AS course_title,
                      u.name AS host_name
               FROM meetings m
               JOIN courses c ON c.id = m.course_id
               JOIN users u ON u.id = m.host_id
               WHERE m.host_id = $1
               ORDER BY m.created_at DESC`
            : `SELECT m.*, c.title AS course_title,
                      u.name AS host_name
               FROM meetings m
               JOIN courses c ON c.id = m.course_id
               JOIN users u ON u.id = m.host_id
               JOIN enrollments e ON e.course_id = m.course_id
               WHERE e.student_id = $1
               ORDER BY m.created_at DESC`;

        const { rows } = await db.query(query, [req.user.id]);

        res.json(rows);

    } catch (error) {
        next(error);
    }
});

// START SCHEDULED MEETING
router.patch(
    '/:code/start',
    allow('teacher'),
    async (req, res, next) => {
        try {
            const { rows } = await db.query(
                `UPDATE meetings
                 SET status = 'live',
                     started_at = NOW()
                 WHERE meeting_code = $1
                   AND host_id = $2
                   AND status = 'scheduled'
                 RETURNING *`,
                [req.params.code, req.user.id]
            );

            if (!rows.length) {
                return res.status(404).json({
                    message: 'Scheduled meeting not found or already started.'
                });
            }

            res.json({
                message: 'Meeting started successfully.',
                meeting: rows[0]
            });

        } catch (error) {
            next(error);
        }
    }
);

// GENERATE SECURE LIVEKIT JOIN TOKEN
router.post('/:code/token', async (req, res, next) => {
    try {
        const meetingResult = await db.query(
            `SELECT *
             FROM meetings
             WHERE meeting_code = $1`,
            [req.params.code]
        );

        if (!meetingResult.rowCount) {
            return res.status(404).json({
                message: 'Meeting not found.'
            });
        }

        const meeting = meetingResult.rows[0];

        if (meeting.status !== 'live') {
            return res.status(400).json({
                message: 'This meeting is not currently live.'
            });
        }

        // TEACHER MUST BE THE MEETING HOST
        if (req.user.role === 'teacher') {
            if (meeting.host_id !== req.user.id) {
                return res.status(403).json({
                    message: 'You are not authorized to join this meeting.'
                });
            }
        }
        // STUDENT MUST BE ENROLLED IN THE CLASSROOM
        else if (req.user.role === 'student') {
            const enrollment = await db.query(
                `SELECT id FROM enrollments
                 WHERE course_id = $1 AND student_id = $2`,
                [meeting.course_id, req.user.id]
            );

            if (!enrollment.rowCount) {
                return res.status(403).json({
                    message: 'You are not enrolled in this classroom.'
                });
            }
        } else {
            return res.status(403).json({
                message: 'Your account cannot join this meeting.'
            });
        }

        const userResult = await db.query(
            'SELECT name FROM users WHERE id = $1',
            [req.user.id]
        );

        const participantName =
            userResult.rows[0]?.name || `User ${req.user.id}`;

        const roomName = `learnspace-${meeting.meeting_code}`;

        const token = await createParticipantToken({
            roomName,
            participantIdentity: `user-${req.user.id}`,
            participantName
        });

        res.json({
            token,
            serverUrl: process.env.LIVEKIT_URL,
            roomName,
            meeting
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
