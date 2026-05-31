const express = require('express');
const router = express.Router();
const LiveAQIData = require('../models/LiveAQIData');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Sensor = require('../models/Sensor');
const SystemLog = require('../models/SystemLog');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const weekAgo = new Date(Date.now() - 7 * 86400000);
        const todayStart = new Date(new Date().setHours(0, 0, 0, 0));

        // Most polluted city this week
        const mostPolluted = await LiveAQIData.aggregate([
            { $match: { fetchedAt: { $gte: weekAgo } } },
            { $group: { _id: '$city', avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' } } },
            { $sort: { avgAqi: -1 } },
            { $limit: 1 },
        ]);

        // Average AQI per city
        const cityAverages = await LiveAQIData.aggregate([
            { $match: { fetchedAt: { $gte: weekAgo } } },
            { $group: { _id: '$city', avgAqi: { $avg: '$aqi' }, totalReadings: { $sum: 1 }, avgPm25: { $avg: '$pm25' }, avgPm10: { $avg: '$pm10' } } },
            { $project: { city: '$_id', avgAqi: { $round: ['$avgAqi', 0] }, totalReadings: 1, avgPm25: { $round: ['$avgPm25', 1] }, avgPm10: { $round: ['$avgPm10', 1] }, _id: 0 } },
            { $sort: { avgAqi: -1 } },
        ]);

        // Alert stats
        const [totalAlerts, unresolvedAlerts, criticalAlerts] = await Promise.all([
            Alert.countDocuments(),
            Alert.countDocuments({ isResolved: false }),
            Alert.countDocuments({ severity: 'critical', isResolved: false }),
        ]);

        // Total live data
        const totalLiveEntries = await LiveAQIData.countDocuments();
        const todayEntries = await LiveAQIData.countDocuments({ fetchedAt: { $gte: todayStart } });

        // User stats
        const [totalUsers, activeUsers, adminCount] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'admin' }),
        ]);

        // Sensor stats
        const [totalSensors, activeSensors] = await Promise.all([
            Sensor.countDocuments(),
            Sensor.countDocuments({ status: 'active' }),
        ]);

        // Error stats
        const errorsToday = await SystemLog.countDocuments({ level: { $in: ['error', 'critical'] }, createdAt: { $gte: todayStart } });
        const totalLogs = await SystemLog.countDocuments();

        // Daily AQI trend (last 7 days overall avg)
        const dailyTrend = await LiveAQIData.aggregate([
            { $match: { fetchedAt: { $gte: weekAgo } } },
            { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$fetchedAt' } }, avgAqi: { $avg: '$aqi' } } },
            { $sort: { _id: 1 } },
        ]);

        res.json({
            success: true,
            data: {
                mostPolluted: mostPolluted[0] || null,
                cityAverages,
                alerts: { total: totalAlerts, unresolved: unresolvedAlerts, critical: criticalAlerts },
                liveData: { total: totalLiveEntries, today: todayEntries },
                users: { total: totalUsers, active: activeUsers, admins: adminCount },
                sensors: { total: totalSensors, active: activeSensors },
                logs: { total: totalLogs, errorsToday },
                dailyTrend,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
