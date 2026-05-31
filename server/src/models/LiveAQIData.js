const mongoose = require('mongoose');

const liveAQIDataSchema = new mongoose.Schema({
    state: { type: String, default: 'Karnataka', index: true },
    city: { type: String, required: true },
    aqi: { type: Number, required: true, min: 0 },
    dominantPollutant: { type: String, default: 'pm25' },
    pm25: { type: Number, default: 0 },
    pm10: { type: Number, default: 0 },
    co: { type: Number, default: 0 },
    no2: { type: Number, default: 0 },
    so2: { type: Number, default: 0 },
    o3: { type: Number, default: 0 },
    temperature: { type: Number, default: null },
    humidity: { type: Number, default: null },
    sourceAPI: { type: String, default: 'WAQI' },
    fetchedAt: { type: Date, default: Date.now },
    isLiveData: { type: Boolean, default: true },
}, { timestamps: true });

liveAQIDataSchema.index({ city: 1, fetchedAt: -1 });
liveAQIDataSchema.index({ fetchedAt: -1 });

module.exports = mongoose.model('LiveAQIData', liveAQIDataSchema);
