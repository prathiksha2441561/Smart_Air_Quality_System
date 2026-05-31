const express = require('express');
const router = express.Router();
const NotificationPreference = require('../models/NotificationPreference');
const { protect } = require('../middleware/auth');

// Get user's notification preferences
router.get('/', protect, async (req, res) => {
    try {
        let pref = await NotificationPreference.findOne({ user: req.user._id });
        if (!pref) {
            pref = await NotificationPreference.create({ user: req.user._id });
        }
        res.json({ success: true, data: pref });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update preferences
router.put('/', protect, async (req, res) => {
    try {
        const { enabled, aqiThreshold, alertCities, emailAlerts, pushAlerts, dailyDigest } = req.body;
        let pref = await NotificationPreference.findOne({ user: req.user._id });
        if (!pref) pref = new NotificationPreference({ user: req.user._id });
        if (enabled !== undefined) pref.enabled = enabled;
        if (aqiThreshold !== undefined) pref.aqiThreshold = Math.max(0, Math.min(500, aqiThreshold));
        if (alertCities) pref.alertCities = alertCities;
        if (emailAlerts !== undefined) pref.emailAlerts = emailAlerts;
        if (pushAlerts !== undefined) pref.pushAlerts = pushAlerts;
        if (dailyDigest !== undefined) pref.dailyDigest = dailyDigest;
        await pref.save();
        res.json({ success: true, data: pref });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Simulated email alert test
router.post('/test-email', protect, async (req, res) => {
    try {
        const pref = await NotificationPreference.findOne({ user: req.user._id });
        if (!pref || !pref.emailAlerts) {
            return res.status(400).json({ success: false, error: 'Email alerts not enabled' });
        }
        // Simulate sending email
        const simulatedEmail = {
            to: req.user.email,
            subject: 'AQI Alert Test - Smart Air Quality System',
            body: `This is a test alert. Your threshold is set to AQI ${pref.aqiThreshold} for cities: ${pref.alertCities.join(', ')}.`,
            sentAt: new Date(),
            status: 'simulated',
        };
        res.json({ success: true, data: simulatedEmail, message: 'Test email simulated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
