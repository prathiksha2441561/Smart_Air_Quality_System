const mongoose = require('mongoose');

const airQualityDataSchema = new mongoose.Schema({
    sensor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sensor',
        required: [true, 'Sensor reference is required'],
    },
    timestamp: {
        type: Date,
        default: Date.now,
        required: true,
    },
    pm25: {
        type: Number,
        required: [true, 'PM2.5 value is required'],
        min: 0,
    },
    pm10: {
        type: Number,
        required: [true, 'PM10 value is required'],
        min: 0,
    },
    o3: {
        type: Number,
        default: 0,
        min: 0,
    },
    no2: {
        type: Number,
        default: 0,
        min: 0,
    },
    so2: {
        type: Number,
        default: 0,
        min: 0,
    },
    co: {
        type: Number,
        default: 0,
        min: 0,
    },
    temperature: {
        type: Number,
        default: null,
    },
    humidity: {
        type: Number,
        default: null,
        min: 0,
        max: 100,
    },
    aqi: {
        type: Number,
        required: true,
        min: 0,
    },
    category: {
        type: String,
        enum: ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
        required: true,
    },
    dominantPollutant: {
        type: String,
        enum: ['pm25', 'pm10', 'o3', 'no2', 'so2', 'co'],
        default: 'pm25',
    },
}, {
    timestamps: true,
});

airQualityDataSchema.index({ sensor: 1, timestamp: -1 });
airQualityDataSchema.index({ timestamp: -1 });
airQualityDataSchema.index({ aqi: 1 });
airQualityDataSchema.index({ category: 1 });

module.exports = mongoose.model('AirQualityData', airQualityDataSchema);
