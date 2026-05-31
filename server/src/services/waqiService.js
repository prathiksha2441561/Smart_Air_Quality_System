const axios = require('axios');
const NodeCache = require('node-cache');
const LiveAQIData = require('../models/LiveAQIData');
const logger = require('./loggerService');
const { classifyRisk } = require('../utils/riskClassifier');
const NotificationPreference = require('../models/NotificationPreference');

const cache = new NodeCache({ stdTTL: 600 });

const KARNATAKA_CITIES = [
    { city: 'Bengaluru', query: 'bangalore', lat: 12.9716, lng: 77.5946 },
    { city: 'Mysuru', query: 'mysore', lat: 12.2958, lng: 76.6394 },
    { city: 'Mangaluru', query: 'mangalore', lat: 12.9141, lng: 74.856 },
    { city: 'Hubballi', query: 'hubli', lat: 15.3647, lng: 75.124 },
    { city: 'Belagavi', query: 'belgaum', lat: 15.8497, lng: 74.4977 },
];

// Track cron metadata for system health
let lastCronExecution = null;
let lastCronDuration = null;
let cronSuccessCount = 0;
let cronFailureCount = 0;

async function fetchCityAQI(cityInfo, apiKey) {
    const start = Date.now();
    try {
        const url = `${process.env.WAQI_API_BASE_URL || 'https://api.waqi.info'}/feed/${cityInfo.query}/?token=${apiKey}`;
        const res = await axios.get(url, { timeout: 10000 });
        const responseTime = Date.now() - start;

        if (res.data.status === 'ok' && res.data.data) {
            const d = res.data.data;
            const iaqi = d.iaqi || {};
            const result = {
                state: 'Karnataka', city: cityInfo.city,
                aqi: d.aqi || 0, dominantPollutant: d.dominantPol || 'pm25',
                pm25: iaqi.pm25?.v || 0, pm10: iaqi.pm10?.v || 0,
                co: iaqi.co?.v || 0, no2: iaqi.no2?.v || 0,
                so2: iaqi.so2?.v || 0, o3: iaqi.o3?.v || 0,
                temperature: iaqi.t?.v || null, humidity: iaqi.h?.v || null,
                sourceAPI: 'WAQI', fetchedAt: new Date(), isLiveData: true,
            };
            cache.set(`live_${cityInfo.city}`, result);
            await logger.apiSuccess('WAQI', cityInfo.city, responseTime);
            return result;
        }
        await logger.apiFailure('WAQI', cityInfo.city, 'Invalid API response', Date.now() - start);
        return null;
    } catch (error) {
        await logger.apiFailure('WAQI', cityInfo.city, error.message, Date.now() - start);
        cronFailureCount++;
        const cached = cache.get(`live_${cityInfo.city}`);
        return cached || null;
    }
}

async function fetchWAQIData(io) {
    const apiKey = process.env.WAQI_API_KEY || 'demo';
    const cronStart = Date.now();
    await logger.cronStart('WAQI_FETCH');
    const results = [];

    for (const cityInfo of KARNATAKA_CITIES) {
        const data = await fetchCityAQI(cityInfo, apiKey);
        if (data) {
            await LiveAQIData.create(data);
            results.push(data);
        }
    }

    lastCronExecution = new Date();
    lastCronDuration = Date.now() - cronStart;
    cronSuccessCount++;

    // Check notification thresholds
    try {
        const prefs = await NotificationPreference.find({ enabled: true });
        for (const pref of prefs) {
            for (const r of results) {
                if (pref.alertCities.includes(r.city) && r.aqi >= pref.aqiThreshold) {
                    const risk = classifyRisk(r.aqi);
                    if (io) {
                        io.emit('aqiAlert', { userId: pref.user, city: r.city, aqi: r.aqi, risk: risk.level, message: `AQI in ${r.city} is ${r.aqi} (${risk.level})` });
                    }
                    pref.lastNotified = new Date();
                    await pref.save();
                }
            }
        }
    } catch (e) {
        await logger.error('NOTIFICATION_CHECK', e.message);
    }

    await logger.cronEnd('WAQI_FETCH', { citiesFetched: results.length, duration: lastCronDuration });
    if (io && results.length > 0) io.emit('liveAQIUpdate', results);
    console.log(`[WAQI] Stored ${results.length} city readings in ${lastCronDuration}ms`);
    return results;
}

function getCachedData(city) { return cache.get(`live_${city}`); }
function getCronStats() { return { lastExecution: lastCronExecution, lastDuration: lastCronDuration, successCount: cronSuccessCount, failureCount: cronFailureCount }; }

module.exports = { fetchWAQIData, getCachedData, KARNATAKA_CITIES, getCronStats };
