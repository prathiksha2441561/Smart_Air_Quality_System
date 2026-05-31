const express = require('express');
const router = express.Router();
const SystemLog = require('../models/SystemLog');
const { protect, authorize } = require('../middleware/auth');

// Get logs (admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { type, level, limit = 50, page = 1 } = req.query;
        const query = {};
        if (type) query.type = type;
        if (level) query.level = level;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [logs, total] = await Promise.all([
            SystemLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).lean(),
            SystemLog.countDocuments(query),
        ]);
        res.json({ success: true, data: logs, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Log stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
    try {
        const stats = await SystemLog.aggregate([
            { $group: { _id: { type: '$type', level: '$level' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);
        const totalLogs = await SystemLog.countDocuments();
        const errorsToday = await SystemLog.countDocuments({ level: { $in: ['error', 'critical'] }, createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } });
        res.json({ success: true, data: { stats, totalLogs, errorsToday } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Clear old logs (admin)
router.delete('/clear', protect, authorize('admin'), async (req, res) => {
    try {
        const cutoff = new Date(Date.now() - 7 * 86400000);
        const result = await SystemLog.deleteMany({ createdAt: { $lt: cutoff } });
        res.json({ success: true, message: `Deleted ${result.deletedCount} logs older than 7 days` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
