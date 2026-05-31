const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
    sensorId: {
        type: String,
        required: [true, 'Sensor ID is required'],
        unique: true,
        trim: true,
    },
    name: {
        type: String,
        required: [true, 'Sensor name is required'],
        trim: true,
    },
    location: {
        name: {
            type: String,
            required: [true, 'Location name is required'],
        },
        latitude: {
            type: Number,
            required: [true, 'Latitude is required'],
            min: -90,
            max: 90,
        },
        longitude: {
            type: Number,
            required: [true, 'Longitude is required'],
            min: -180,
            max: 180,
        },
    },
    type: {
        type: String,
        enum: ['indoor', 'outdoor', 'industrial', 'mobile'],
        default: 'outdoor',
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'maintenance'],
        default: 'active',
    },
    installedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    lastReading: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});

sensorSchema.index({ 'location.name': 1 });
sensorSchema.index({ status: 1 });
sensorSchema.index({ sensorId: 1 });

module.exports = mongoose.model('Sensor', sensorSchema);
