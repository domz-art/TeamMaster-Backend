// routes/authRoutes.js
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { authRequired } = require('../middleware/authMiddleware');

// POST /auth/signup
router.post('/signup', authController.signup);

// POST /auth/login
router.post('/login', authController.login);

// POST /auth/logout  (must be logged in)
router.post('/logout', authRequired, authController.logout);

// GET /auth/me  (must be logged in)
router.get('/me', authRequired, authController.getMe);

module.exports = router;
