const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Sensor = require('../models/Sensor');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/sensors
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const { status, type, search } = req.query;

        const query = {};
        if (status) query.status = status;
        if (type) query.type = type;
        if (search) {
            query.$or = [
                { name: new RegExp(search, 'i') },
                { sensorId: new RegExp(search, 'i') },
                { 'location.name': new RegExp(search, 'i') },
            ];
        }

        const sortField = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.order === 'asc' ? 1 : -1;

        const total = await Sensor.countDocuments(query);
        const sensors = await Sensor.find(query)
            .populate('installedBy', 'name email')
            .sort({ [sortField]: sortOrder })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            data: sensors,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/sensors/all
router.get('/all', protect, async (req, res) => {
    try {
        const sensors = await Sensor.find({ status: 'active' }).select('sensorId name location status');
        res.json({ success: true, data: sensors });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/sensors/stats
router.get('/stats', protect, async (req, res) => {
    try {
        const total = await Sensor.countDocuments();
        const active = await Sensor.countDocuments({ status: 'active' });
        const inactive = await Sensor.countDocuments({ status: 'inactive' });
        const maintenance = await Sensor.countDocuments({ status: 'maintenance' });

        res.json({
            success: true,
            data: { total, active, inactive, maintenance },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   GET /api/sensors/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const sensor = await Sensor.findById(req.params.id).populate('installedBy', 'name email');
        if (!sensor) {
            return res.status(404).json({ success: false, error: 'Sensor not found' });
        }
        res.json({ success: true, data: sensor });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   POST /api/sensors
router.post('/', protect, authorize('admin'), [
    body('sensorId').trim().notEmpty().withMessage('Sensor ID is required'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('location.name').trim().notEmpty().withMessage('Location name is required'),
    body('location.latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('location.longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const existing = await Sensor.findOne({ sensorId: req.body.sensorId });
        if (existing) {
            return res.status(400).json({ success: false, error: 'Sensor ID already exists' });
        }

        const sensor = await Sensor.create({ ...req.body, installedBy: req.user._id });
        const io = req.app.get('io');
        if (io) io.emit('sensorUpdate', { type: 'created', sensor });

        res.status(201).json({ success: true, data: sensor });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   PUT /api/sensors/:id
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const sensor = await Sensor.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!sensor) {
            return res.status(404).json({ success: false, error: 'Sensor not found' });
        }
        const io = req.app.get('io');
        if (io) io.emit('sensorUpdate', { type: 'updated', sensor });

        res.json({ success: true, data: sensor });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @route   DELETE /api/sensors/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const sensor = await Sensor.findByIdAndDelete(req.params.id);
        if (!sensor) {
            return res.status(404).json({ success: false, error: 'Sensor not found' });
        }
        const io = req.app.get('io');
        if (io) io.emit('sensorUpdate', { type: 'deleted', sensorId: req.params.id });

        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
