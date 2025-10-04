const express = require('express');
const { signup, login, forgotPassword, getCurrentUser, setPassword } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public routes
router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/set-password', setPassword);

// Protected routes
router.get('/me', authMiddleware, getCurrentUser);

module.exports = router;
