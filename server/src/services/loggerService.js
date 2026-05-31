const SystemLog = require('../models/SystemLog');

const logger = {
    async log(type, source, message, details = {}, level = 'info') {
        try {
            await SystemLog.create({ type, source, message, details, level });
        } catch (e) {
            console.error('[Logger] Failed to write log:', e.message);
        }
    },
    async cronStart(source) {
        return this.log('cron_execution', source, `Cron job started: ${source}`, { status: 'started', startedAt: new Date() });
    },
    async cronEnd(source, result) {
        return this.log('cron_execution', source, `Cron job completed: ${source}`, { status: 'completed', ...result });
    },
    async apiSuccess(source, city, responseTime) {
        return this.log('api_success', source, `API call succeeded for ${city}`, { city, responseTime }, 'info');
    },
    async apiFailure(source, city, error, responseTime) {
        return this.log('api_failure', source, `API call failed for ${city}: ${error}`, { city, error, responseTime }, 'error');
    },
    async error(source, message, details = {}) {
        return this.log('error', source, message, details, 'error');
    },
    async systemEvent(source, message, details = {}) {
        return this.log('system_event', source, message, details, 'info');
    },
};

module.exports = logger;
