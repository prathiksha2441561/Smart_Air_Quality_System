const cron = require('node-cron');
const { fetchWAQIData } = require('./waqiService');

function startCronJobs(io) {
    console.log('Starting WAQI cron scheduler (every 10 minutes)...');

    // Run immediately on start
    fetchWAQIData(io).catch(err => console.error('Initial WAQI fetch failed:', err.message));

    // Then every 10 minutes
    cron.schedule('*/10 * * * *', async () => {
        console.log(`[CRON] Fetching WAQI data at ${new Date().toISOString()}`);
        try {
            await fetchWAQIData(io);
        } catch (error) {
            console.error('[CRON] WAQI fetch error:', error.message);
        }
    });
}

module.exports = { startCronJobs };
