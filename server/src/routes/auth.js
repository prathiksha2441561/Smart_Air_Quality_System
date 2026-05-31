const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { protect } = require('../middleware/auth');

const generateAccessToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'default_secret', { expiresIn: process.env.JWT_EXPIRE || '15m' });
const generateRefreshToken = () => crypto.randomBytes(40).toString('hex');

// Register
router.post('/register', [
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
        const { name, email, password } = req.body;
        if (await User.findOne({ email })) return res.status(400).json({ success: false, error: 'Email already registered' });
        const user = await User.create({ name, email, password });
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken();
        await RefreshToken.create({ user: user._id, token: refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdByIp: req.ip });
        res.status(201).json({ success: true, accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Login
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').exists(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');
        if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });
        if (user.isLocked) {
            const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
            return res.status(423).json({ success: false, error: `Account locked. Try again in ${mins} minutes.` });
        }
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            await user.incLoginAttempts();
            const attemptsLeft = (parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5) - (user.loginAttempts + 1);
            return res.status(401).json({ success: false, error: `Invalid credentials. ${Math.max(attemptsLeft, 0)} attempts remaining.` });
        }
        await user.resetLoginAttempts();
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken();
        await RefreshToken.create({ user: user._id, token: refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdByIp: req.ip });
        res.json({ success: true, accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Refresh Token
router.post('/refresh-token', async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(400).json({ success: false, error: 'Refresh token required' });
        const stored = await RefreshToken.findOne({ token: refreshToken });
        if (!stored || stored.revokedAt || stored.isExpired) return res.status(401).json({ success: false, error: 'Invalid refresh token' });
        const user = await User.findById(stored.user);
        if (!user || !user.isActive) return res.status(401).json({ success: false, error: 'User not found' });
        // Revoke old and issue new
        stored.revokedAt = new Date();
        await stored.save();
        const newAccessToken = generateAccessToken(user._id);
        const newRefreshToken = generateRefreshToken();
        await RefreshToken.create({ user: user._id, token: newRefreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdByIp: req.ip });
        res.json({ success: true, accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Logout
router.post('/logout', protect, async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await RefreshToken.updateOne({ token: refreshToken }, { revokedAt: new Date() });
        }
        res.json({ success: true, message: 'Logged out' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get current user
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
