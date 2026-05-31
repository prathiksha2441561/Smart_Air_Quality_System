const express = require('express');
const router = express.Router();
const LiveAQIData = require('../models/LiveAQIData');
const AirQualityData = require('../models/AirQualityData');
const { protect } = require('../middleware/auth');

// Weekly comparison
router.get('/weekly', protect, async (req, res) => {
    try {
        const { city } = req.query;
        const match = city ? { city } : {};
        const data = await LiveAQIData.aggregate([
            { $match: { ...match, fetchedAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) } } },
            { $group: { _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$fetchedAt' } }, city: '$city' }, avgAqi: { $avg: '$aqi' }, avgPm25: { $avg: '$pm25' }, count: { $sum: 1 } } },
            { $sort: { '_id.date': 1 } },
        ]);
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Moving average (for forecast visualization)
router.get('/forecast/:city', protect, async (req, res) => {
    try {
        const { city } = req.params;
        const historicalData = await LiveAQIData.find({ city, fetchedAt: { $gte: new Date(Date.now() - 72 * 60 * 60 * 1000) } })
            .sort({ fetchedAt: 1 }).select('aqi fetchedAt');

        const values = historicalData.map(d => d.aqi);
        const windowSize = 6;
        const movingAvg = [];
        for (let i = 0; i < values.length; i++) {
            const start = Math.max(0, i - windowSize + 1);
            const window = values.slice(start, i + 1);
            movingAvg.push({ aqi: Math.round(window.reduce((a, b) => a + b, 0) / window.length), fetchedAt: historicalData[i].fetchedAt });
        }

        // Simple linear forecast for next 24h (6 data points at 4h intervals)
        const forecast = [];
        if (movingAvg.length >= 2) {
            const recent = movingAvg.slice(-12);
            const trend = recent.length >= 2 ? (recent[recent.length - 1].aqi - recent[0].aqi) / recent.length : 0;
            const lastAqi = movingAvg[movingAvg.length - 1].aqi;
            for (let i = 1; i <= 6; i++) {
                const predictedAqi = Math.max(0, Math.min(500, Math.round(lastAqi + trend * i + (Math.random() - 0.5) * 10)));
                forecast.push({ aqi: predictedAqi, fetchedAt: new Date(Date.now() + i * 4 * 60 * 60 * 1000), isForecast: true });
            }
        }

        res.json({ success: true, data: { historical: movingAvg, forecast } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Dashboard summary stats
router.get('/summary', protect, async (req, res) => {
    try {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const pipeline = [
            { $match: { fetchedAt: { $gte: oneDayAgo } } },
            { $group: { _id: '$city', latestAqi: { $last: '$aqi' }, avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' }, minAqi: { $min: '$aqi' }, readings: { $sum: 1 } } },
            { $sort: { latestAqi: -1 } },
        ];
        const cityStats = await LiveAQIData.aggregate(pipeline);
        const overallAvg = cityStats.length ? Math.round(cityStats.reduce((s, c) => s + c.avgAqi, 0) / cityStats.length) : 0;

        res.json({ success: true, data: { cityStats, overallAvgAqi: overallAvg, totalCities: cityStats.length } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
