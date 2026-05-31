const express = require('express');
const router = express.Router();
const LiveAQIData = require('../models/LiveAQIData');
const { protect } = require('../middleware/auth');
const { classifyRisk, detectTrend, generateRiskReport } = require('../utils/riskClassifier');

// Compare two cities
router.get('/cities', protect, async (req, res) => {
    try {
        const { city1, city2 } = req.query;
        if (!city1 || !city2) return res.status(400).json({ success: false, error: 'city1 and city2 required' });

        const [latest1, latest2, prev1, prev2] = await Promise.all([
            LiveAQIData.findOne({ city: city1 }).sort({ fetchedAt: -1 }),
            LiveAQIData.findOne({ city: city2 }).sort({ fetchedAt: -1 }),
            LiveAQIData.findOne({ city: city1 }).sort({ fetchedAt: -1 }).skip(1),
            LiveAQIData.findOne({ city: city2 }).sort({ fetchedAt: -1 }).skip(1),
        ]);

        const risk1 = generateRiskReport({ city: city1, aqi: latest1?.aqi || 0, previousAqi: prev1?.aqi });
        const risk2 = generateRiskReport({ city: city2, aqi: latest2?.aqi || 0, previousAqi: prev2?.aqi });

        res.json({ success: true, data: { city1: { ...latest1?.toObject(), riskReport: risk1 }, city2: { ...latest2?.toObject(), riskReport: risk2 } } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Today vs Yesterday for a city
router.get('/today-vs-yesterday', protect, async (req, res) => {
    try {
        const { city } = req.query;
        if (!city) return res.status(400).json({ success: false, error: 'city required' });
        const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
        const yesterdayStart = new Date(todayStart.getTime() - 86400000);

        const [todayData, yesterdayData] = await Promise.all([
            LiveAQIData.aggregate([{ $match: { city, fetchedAt: { $gte: todayStart } } }, { $group: { _id: null, avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' }, minAqi: { $min: '$aqi' }, avgPm25: { $avg: '$pm25' }, avgPm10: { $avg: '$pm10' }, count: { $sum: 1 } } }]),
            LiveAQIData.aggregate([{ $match: { city, fetchedAt: { $gte: yesterdayStart, $lt: todayStart } } }, { $group: { _id: null, avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' }, minAqi: { $min: '$aqi' }, avgPm25: { $avg: '$pm25' }, avgPm10: { $avg: '$pm10' }, count: { $sum: 1 } } }]),
        ]);

        const today = todayData[0] || { avgAqi: 0, maxAqi: 0, minAqi: 0, count: 0 };
        const yesterday = yesterdayData[0] || { avgAqi: 0, maxAqi: 0, minAqi: 0, count: 0 };
        const change = today.avgAqi && yesterday.avgAqi ? Math.round(today.avgAqi - yesterday.avgAqi) : 0;
        const trend = detectTrend(Math.round(today.avgAqi || 0), Math.round(yesterday.avgAqi || 0));

        res.json({ success: true, data: { city, today: { ...today, avgAqi: Math.round(today.avgAqi || 0) }, yesterday: { ...yesterday, avgAqi: Math.round(yesterday.avgAqi || 0) }, change, trend } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Weekly comparison
router.get('/weekly', protect, async (req, res) => {
    try {
        const { city1, city2 } = req.query;
        if (!city1 || !city2) return res.status(400).json({ success: false, error: 'city1 and city2 required' });
        const weekAgo = new Date(Date.now() - 7 * 86400000);

        const data = await LiveAQIData.aggregate([
            { $match: { city: { $in: [city1, city2] }, fetchedAt: { $gte: weekAgo } } },
            { $group: { _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$fetchedAt' } }, city: '$city' }, avgAqi: { $avg: '$aqi' }, avgPm25: { $avg: '$pm25' } } },
            { $sort: { '_id.date': 1 } },
        ]);

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Risk classification for all cities
router.get('/risk', protect, async (req, res) => {
    try {
        const cities = ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'];
        const reports = [];
        for (const city of cities) {
            const [latest, prev] = await Promise.all([
                LiveAQIData.findOne({ city }).sort({ fetchedAt: -1 }),
                LiveAQIData.findOne({ city }).sort({ fetchedAt: -1 }).skip(1),
            ]);
            if (latest) reports.push(generateRiskReport({ city, aqi: latest.aqi, previousAqi: prev?.aqi }));
        }
        res.json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
