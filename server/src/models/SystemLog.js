const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema({
    type: { type: String, enum: ['cron_execution', 'api_failure', 'api_success', 'error', 'auth_failure', 'system_event'], required: true },
    source: { type: String, required: true },
    message: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    level: { type: String, enum: ['info', 'warn', 'error', 'critical'], default: 'info' },
    responseTime: { type: Number, default: null },
    city: { type: String, default: null },
}, { timestamps: true });

systemLogSchema.index({ type: 1, createdAt: -1 });
systemLogSchema.index({ level: 1 });
systemLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SystemLog', systemLogSchema);
