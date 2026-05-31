const mongoose = require('mongoose');

const notificationPrefSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    enabled: { type: Boolean, default: true },
    aqiThreshold: { type: Number, default: 150, min: 0, max: 500 },
    alertCities: { type: [String], default: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'] },
    emailAlerts: { type: Boolean, default: false },
    pushAlerts: { type: Boolean, default: true },
    dailyDigest: { type: Boolean, default: false },
    lastNotified: { type: Date, default: null },
}, { timestamps: true });

notificationPrefSchema.index({ user: 1 });

module.exports = mongoose.model('NotificationPreference', notificationPrefSchema);
