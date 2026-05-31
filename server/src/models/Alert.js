const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    sensor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sensor',
        required: [true, 'Sensor reference is required'],
    },
    type: {
        type: String,
        enum: ['threshold_exceeded', 'sensor_offline', 'rapid_change', 'hazardous'],
        required: [true, 'Alert type is required'],
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: [true, 'Severity is required'],
    },
    message: {
        type: String,
        required: [true, 'Alert message is required'],
    },
    pollutant: {
        type: String,
        enum: ['pm25', 'pm10', 'o3', 'no2', 'so2', 'co', 'aqi', null],
        default: null,
    },
    value: {
        type: Number,
        default: null,
    },
    threshold: {
        type: Number,
        default: null,
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    isResolved: {
        type: Boolean,
        default: false,
    },
    resolvedAt: {
        type: Date,
        default: null,
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
}, {
    timestamps: true,
});

alertSchema.index({ sensor: 1, createdAt: -1 });
alertSchema.index({ isRead: 1 });
alertSchema.index({ severity: 1 });
alertSchema.index({ isResolved: 1 });

module.exports = mongoose.model('Alert', alertSchema);
