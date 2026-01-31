const express = require('express');
const passport = require('../config/passport');
const authController = require('../controllers/auth.controller');
const rateLimitMiddleware = require('../middlewares/rateLimit.middleware');

const router = express.Router();

router.post('/register', rateLimitMiddleware, authController.register);
router.post('/login', rateLimitMiddleware, authController.login);
router.post('/refresh', authController.refreshToken);

// Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/login-failed' }),
    authController.handleOAuthCallback
);

// GitHub
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get('/github/callback',
    passport.authenticate('github', { session: false, failureRedirect: '/login-failed' }),
    authController.handleOAuthCallback
);

module.exports = router;
