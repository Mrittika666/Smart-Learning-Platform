
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// REGISTER
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (
            !name ||
            !email ||
            !password ||
            !['student', 'teacher'].includes(role)
        ) {
            return res.status(400).json({
                message: 'Name, email, password and valid role are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const { rows } = await db.query(
            `INSERT INTO users
            (name, email, password_hash, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, role`,
            [name, email.toLowerCase(), hash, role]
        );

        res.status(201).json({
            user: rows[0],
            token: jwt.sign(
                rows[0],
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            )
        });

    } catch (e) {
        if (e.code === '23505') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        next(e);
    }
});

// LOGIN
router.post('/login', async (req, res, next) => {
    try {
        console.log(
            'LOGIN REQUEST RECEIVED:',
            req.body.email
        );

        const { email, password } = req.body;

        const { rows } = await db.query(
            'SELECT * FROM users WHERE email = $1',
            [String(email || '').toLowerCase()]
        );

        if (
            !rows[0] ||
            !(await bcrypt.compare(
                password || '',
                rows[0].password_hash
            ))
        ) {
            return res.status(401).json({
                message: 'Incorrect email or password'
            });
        }

        const {
            id,
            name,
            email: mail,
            role
        } = rows[0];

        const user = {
            id,
            name,
            email: mail,
            role
        };

        const token = jwt.sign(
            user,
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            user,
            token
        });

    } catch (e) {
        console.error('LOGIN ERROR:', e.message);
        next(e);
    }
});

module.exports = router;
