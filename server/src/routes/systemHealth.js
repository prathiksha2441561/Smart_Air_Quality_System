const express = require('express');
const router = express.Router();
const os = require('os');
const mongoose = require('mongoose');
const { protect, authorize } = require('../middleware/auth');
const { getCronStats } = require('../services/waqiService');
const SystemLog = require('../models/SystemLog');

const serverStartTime = Date.now();

// System health overview
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const cronStats = getCronStats();
        const dbState = mongoose.connection.readyState; // 0=disconnected 1=connected 2=connecting 3=disconnecting
        const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
        const uptime = Date.now() - serverStartTime;

        // Recent API failure count (last 24h)
        const oneDayAgo = new Date(Date.now() - 86400000);
        const [apiFailures, apiSuccesses, recentLogs] = await Promise.all([
            SystemLog.countDocuments({ type: 'api_failure', createdAt: { $gte: oneDayAgo } }),
            SystemLog.countDocuments({ type: 'api_success', createdAt: { $gte: oneDayAgo } }),
            SystemLog.find().sort({ createdAt: -1 }).limit(10).lean(),
        ]);

        const avgResponseTime = await SystemLog.aggregate([
            { $match: { type: 'api_success', createdAt: { $gte: oneDayAgo }, 'details.responseTime': { $exists: true } } },
            { $group: { _id: null, avg: { $avg: '$details.responseTime' }, max: { $max: '$details.responseTime' }, min: { $min: '$details.responseTime' } } },
        ]);

        res.json({
            success: true,
            data: {
                server: {
                    uptime,
                    uptimeFormatted: formatUptime(uptime),
                    nodeVersion: process.version,
                    platform: os.platform(),
                    memory: { total: os.totalmem(), free: os.freemem(), used: os.totalmem() - os.freemem(), usagePercent: Math.round(((os.totalmem() - os.freemem()) / os.totalmem()) * 100) },
                    cpuLoad: os.loadavg(),
                },
                database: { status: dbStates[dbState], host: mongoose.connection.host || 'localhost', name: mongoose.connection.name || 'smart_air_quality' },
                cron: cronStats,
                api: { failures24h: apiFailures, successes24h: apiSuccesses, successRate: apiSuccesses + apiFailures > 0 ? Math.round((apiSuccesses / (apiSuccesses + apiFailures)) * 100) : 100, responseTime: avgResponseTime[0] || { avg: 0, max: 0, min: 0 } },
                recentLogs,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

function formatUptime(ms) {
    const s = Math.floor(ms / 1000); const m = Math.floor(s / 60); const h = Math.floor(m / 60); const d = Math.floor(h / 24);
    return `${d}d ${h % 24}h ${m % 60}m ${s % 60}s`;
}

module.exports = router;
