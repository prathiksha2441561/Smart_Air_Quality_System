const express = require('express');
const router = express.Router();
const LiveAQIData = require('../models/LiveAQIData');
const { protect } = require('../middleware/auth');
const { getCachedData, KARNATAKA_CITIES } = require('../services/waqiService');

// Get latest live data for all Karnataka cities
router.get('/latest', protect, async (req, res) => {
    try {
        const results = [];
        for (const c of KARNATAKA_CITIES) {
            const data = await LiveAQIData.findOne({ city: c.city }).sort({ fetchedAt: -1 });
            if (data) {
                results.push({ ...data.toObject(), lat: c.lat, lng: c.lng });
            } else {
                const cached = getCachedData(c.city);
                if (cached) results.push({ ...cached, lat: c.lat, lng: c.lng });
            }
        }
        res.json({ success: true, data: results, lastUpdated: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get live data for specific city
router.get('/city/:city', protect, async (req, res) => {
    try {
        const { city } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const total = await LiveAQIData.countDocuments({ city });
        const data = await LiveAQIData.find({ city }).sort({ fetchedAt: -1 }).skip(skip).limit(limit);
        res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get 24h trend for a city
router.get('/trend/:city', protect, async (req, res) => {
    try {
        const { city } = req.params;
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const data = await LiveAQIData.find({ city, fetchedAt: { $gte: since } }).sort({ fetchedAt: 1 }).select('aqi pm25 pm10 temperature humidity fetchedAt');
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get cities list
router.get('/cities', protect, (req, res) => {
    res.json({ success: true, data: KARNATAKA_CITIES });
});

module.exports = router;
