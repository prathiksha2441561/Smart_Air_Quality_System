const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Alert = require('../models/Alert');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/alerts
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const skip = (page - 1) * limit;
        const { severity, isRead, isResolved, sensor } = req.query;

        const query = {};
        if (severity) query.severity = severity;
        if (isRead !== undefined) query.isRead = isRead === 'true';
        if (isResolved !== undefined) query.isResolved = isResolved === 'true';
        if (sensor) query.sensor = sensor;

        const total = await Alert.countDocuments(query);
        const alerts = await Alert.find(query)
            .populate('sensor', 'sensorId name location')
            .populate('resolvedBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            data: alerts,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/alerts/stats
router.get('/stats', protect, async (req, res) => {
    try {
        const total = await Alert.countDocuments();
        const unread = await Alert.countDocuments({ isRead: false });
        const unresolved = await Alert.countDocuments({ isResolved: false });
        const critical = await Alert.countDocuments({ severity: 'critical', isResolved: false });

        const severityDist = await Alert.aggregate([
            { $group: { _id: '$severity', count: { $sum: 1 } } },
        ]);

        res.json({
            success: true,
            data: { total, unread, unresolved, critical, severityDist },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   POST /api/alerts
router.post('/', protect, authorize('admin'), [
    body('sensor').notEmpty().withMessage('Sensor is required'),
    body('type').isIn(['threshold_exceeded', 'sensor_offline', 'rapid_change', 'hazardous']).withMessage('Valid alert type required'),
    body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Valid severity required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const alert = await Alert.create(req.body);
        const populated = await Alert.findById(alert._id)
            .populate('sensor', 'sensorId name location');

        const io = req.app.get('io');
        if (io) io.emit('newAlert', populated);

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   PUT /api/alerts/:id/read
router.put('/:id/read', protect, async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        ).populate('sensor', 'sensorId name location');

        if (!alert) {
            return res.status(404).json({ success: false, error: 'Alert not found' });
        }
        res.json({ success: true, data: alert });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   PUT /api/alerts/:id/resolve
router.put('/:id/resolve', protect, authorize('admin'), async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { isResolved: true, resolvedAt: new Date(), resolvedBy: req.user._id },
            { new: true }
        ).populate('sensor', 'sensorId name location').populate('resolvedBy', 'name email');

        if (!alert) {
            return res.status(404).json({ success: false, error: 'Alert not found' });
        }

        const io = req.app.get('io');
        if (io) io.emit('alertResolved', alert);

        res.json({ success: true, data: alert });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   DELETE /api/alerts/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);
        if (!alert) {
            return res.status(404).json({ success: false, error: 'Alert not found' });
        }
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
