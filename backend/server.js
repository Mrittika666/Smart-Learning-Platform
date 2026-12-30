
require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const { Server } = require('socket.io');
const db = require('./config/db');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());

// SERVE UPLOADED ASSIGNMENT FILES
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

// DATABASE HEALTH CHECK
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

// API ROUTES
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api', require('./routes/apiRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));
// ERROR HANDLER
app.use((err, req, res, next) => {
    console.error(err);

    if (err instanceof require('multer').MulterError) {
        return res.status(400).json({
            message: err.message
        });
    }

    res.status(500).json({
        message: err.message || 'Server error'
    });
});

// SOCKET.IO CHAT
io.on('connection', socket => {

    socket.on('join-course', courseId => {
        socket.join(`course-${courseId}`);
    });

    socket.on('send-message', async data => {
        try {
            const { courseId, userId, message } = data;

            if (!courseId || !userId || !message?.trim()) {
                return;
            }

            const { rows } = await db.query(
                `INSERT INTO chat_messages
                 (course_id, sender_id, message)
                 VALUES ($1, $2, $3)
                 RETURNING id, message, created_at`,
                [courseId, userId, message.trim()]
            );

            const user = await db.query(
                'SELECT name FROM users WHERE id=$1',
                [userId]
            );

            io.to(`course-${courseId}`).emit('new-message', {
                ...rows[0],
                sender_id: userId,
                sender_name: user.rows[0]?.name || 'User'
            });

        } catch (error) {
            console.error('Chat error:', error.message);
        }
    });
});

// START SERVER
const port = process.env.PORT || 5000;

server.listen(port, () => {
    console.log(`API running at http://localhost:${port}`);
});
