const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const AirQualityData = require('../models/AirQualityData');
const Sensor = require('../models/Sensor');
const { protect, authorize } = require('../middleware/auth');
const { calculateAQI, getAQICategory, getHealthSuggestions } = require('../utils/aqiCalculator');

// @route   GET /api/air-quality
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const { sensor, category, startDate, endDate, minAqi, maxAqi } = req.query;

        const query = {};
        if (sensor) query.sensor = sensor;
        if (category) query.category = category;
        if (startDate || endDate) {
            query.timestamp = {};
            if (startDate) query.timestamp.$gte = new Date(startDate);
            if (endDate) query.timestamp.$lte = new Date(endDate);
        }
        if (minAqi || maxAqi) {
            query.aqi = {};
            if (minAqi) query.aqi.$gte = parseInt(minAqi);
            if (maxAqi) query.aqi.$lte = parseInt(maxAqi);
        }

        const sortField = req.query.sortBy || 'timestamp';
        const sortOrder = req.query.order === 'asc' ? 1 : -1;

        const total = await AirQualityData.countDocuments(query);
        const data = await AirQualityData.find(query)
            .populate('sensor', 'sensorId name location')
            .sort({ [sortField]: sortOrder })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            data,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/air-quality/latest
router.get('/latest', protect, async (req, res) => {
    try {
        const sensors = await Sensor.find({ status: 'active' });
        const latestData = [];

        for (const sensor of sensors) {
            const data = await AirQualityData.findOne({ sensor: sensor._id })
                .sort({ timestamp: -1 })
                .populate('sensor', 'sensorId name location status');
            if (data) {
                latestData.push({
                    ...data.toObject(),
                    healthSuggestions: getHealthSuggestions(data.aqi),
                });
            }
        }

        res.json({ success: true, data: latestData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/air-quality/stats
router.get('/stats', protect, async (req, res) => {
    try {
        const totalReadings = await AirQualityData.countDocuments();
        const avgAqi = await AirQualityData.aggregate([
            { $group: { _id: null, avgAqi: { $avg: '$aqi' } } },
        ]);

        const categoryDistribution = await AirQualityData.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        const recentTrend = await AirQualityData.aggregate([
            { $match: { timestamp: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
                    avgAqi: { $avg: '$aqi' },
                    maxAqi: { $max: '$aqi' },
                    minAqi: { $min: '$aqi' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        res.json({
            success: true,
            data: {
                totalReadings,
                averageAqi: avgAqi[0]?.avgAqi ? Math.round(avgAqi[0].avgAqi) : 0,
                categoryDistribution,
                recentTrend,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/air-quality/sensor/:sensorId
router.get('/sensor/:sensorId', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const { startDate, endDate } = req.query;

        const query = { sensor: req.params.sensorId };
        if (startDate || endDate) {
            query.timestamp = {};
            if (startDate) query.timestamp.$gte = new Date(startDate);
            if (endDate) query.timestamp.$lte = new Date(endDate);
        }

        const total = await AirQualityData.countDocuments(query);
        const data = await AirQualityData.find(query)
            .populate('sensor', 'sensorId name location')
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            data,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route  GET /api/air-quality/health/:aqi
router.get('/health/:aqi', protect, (req, res) => {
    const aqi = parseInt(req.params.aqi);
    if (isNaN(aqi) || aqi < 0) {
        return res.status(400).json({ success: false, error: 'Invalid AQI value' });
    }
    res.json({ success: true, data: getHealthSuggestions(aqi) });
});

// @route   POST /api/air-quality
router.post('/', protect, authorize('admin'), [
    body('sensor').notEmpty().withMessage('Sensor ID is required'),
    body('pm25').isFloat({ min: 0 }).withMessage('Valid PM2.5 value required'),
    body('pm10').isFloat({ min: 0 }).withMessage('Valid PM10 value required'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const sensorExists = await Sensor.findById(req.body.sensor);
        if (!sensorExists) {
            return res.status(404).json({ success: false, error: 'Sensor not found' });
        }

        const { aqi, dominantPollutant } = calculateAQI(req.body);
        const category = getAQICategory(aqi);

        const airData = await AirQualityData.create({
            ...req.body,
            aqi,
            category,
            dominantPollutant,
            timestamp: req.body.timestamp || new Date(),
        });

        // Update sensor lastReading
        await Sensor.findByIdAndUpdate(req.body.sensor, { lastReading: airData.timestamp });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            const populated = await AirQualityData.findById(airData._id)
                .populate('sensor', 'sensorId name location');
            io.emit('newReading', {
                ...populated.toObject(),
                healthSuggestions: getHealthSuggestions(aqi),
            });
        }

        res.status(201).json({ success: true, data: airData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
