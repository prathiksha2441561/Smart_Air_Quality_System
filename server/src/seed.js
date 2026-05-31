const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env.example' });
if (!process.env.MONGODB_URI) dotenv.config({ path: './.env' });
const User = require('./models/User');
const Sensor = require('./models/Sensor');
const AirQualityData = require('./models/AirQualityData');
const Alert = require('./models/Alert');
const LiveAQIData = require('./models/LiveAQIData');
const SystemLog = require('./models/SystemLog');
const NotificationPreference = require('./models/NotificationPreference');

function rand(min, max) { return Math.round((Math.random() * (max - min) + min) * 100) / 100; }
function getCat(aqi) { if (aqi <= 50) return 'Good'; if (aqi <= 100) return 'Moderate'; if (aqi <= 150) return 'Unhealthy for Sensitive Groups'; if (aqi <= 200) return 'Unhealthy'; if (aqi <= 300) return 'Very Unhealthy'; return 'Hazardous'; }

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_air_quality');
        console.log('Connected to MongoDB');
        await Promise.all([User.deleteMany({}), Sensor.deleteMany({}), AirQualityData.deleteMany({}), Alert.deleteMany({}), LiveAQIData.deleteMany({}), SystemLog.deleteMany({}), NotificationPreference.deleteMany({})]);
        console.log('Cleared data');

        const admin = await User.create({ name: 'Admin User', email: 'admin@airquality.com', password: 'Admin@123', role: 'admin' });
        const john = await User.create({ name: 'John Doe', email: 'john@example.com', password: 'User@1234', role: 'user' });
        await User.create({ name: 'Jane Smith', email: 'jane@example.com', password: 'User@1234', role: 'user' });
        await User.create({ name: 'Bob Wilson', email: 'bob@example.com', password: 'User@1234', role: 'user' });
        await User.create({ name: 'Sarah Admin', email: 'sarah@airquality.com', password: 'Admin@123', role: 'admin' });
        console.log('✓ 5 users created');

        // Notification prefs
        await NotificationPreference.create({ user: john._id, enabled: true, aqiThreshold: 150, alertCities: ['Bengaluru', 'Mysuru'], emailAlerts: true, pushAlerts: true });
        await NotificationPreference.create({ user: admin._id, enabled: true, aqiThreshold: 200, alertCities: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'], emailAlerts: true, pushAlerts: true, dailyDigest: true });
        console.log('✓ Notification preferences created');

        const sensorsData = [
            { sensorId: 'SEN-001', name: 'Downtown Station', location: { name: 'Bengaluru Central', latitude: 12.9716, longitude: 77.5946 }, type: 'outdoor', status: 'active' },
            { sensorId: 'SEN-002', name: 'Industrial Zone', location: { name: 'Peenya Industrial', latitude: 13.0299, longitude: 77.5185 }, type: 'industrial', status: 'active' },
            { sensorId: 'SEN-003', name: 'Cubbon Park Monitor', location: { name: 'Cubbon Park', latitude: 12.9763, longitude: 77.5929 }, type: 'outdoor', status: 'active' },
            { sensorId: 'SEN-004', name: 'School Campus', location: { name: 'Jayanagar', latitude: 12.9308, longitude: 77.5838 }, type: 'indoor', status: 'active' },
            { sensorId: 'SEN-005', name: 'Highway Monitor', location: { name: 'NICE Road', latitude: 12.8888, longitude: 77.5150 }, type: 'outdoor', status: 'active' },
            { sensorId: 'SEN-006', name: 'Hospital Sensor', location: { name: 'Mysuru Hospital', latitude: 12.2958, longitude: 76.6394 }, type: 'outdoor', status: 'maintenance' },
            { sensorId: 'SEN-007', name: 'Factory Complex', location: { name: 'Mangaluru Port', latitude: 12.9141, longitude: 74.856 }, type: 'industrial', status: 'active' },
            { sensorId: 'SEN-008', name: 'Market Area', location: { name: 'Hubballi Market', latitude: 15.3647, longitude: 75.124 }, type: 'outdoor', status: 'active' },
        ];
        const sensors = [];
        for (const s of sensorsData) { sensors.push(await Sensor.create({ ...s, installedBy: admin._id, lastReading: new Date() })); }
        console.log('✓ 8 sensors created');

        const pollutants = ['pm25', 'pm10', 'o3', 'no2', 'so2', 'co'];
        const active = sensors.filter(s => s.status === 'active');
        const batch = [];
        for (let d = 29; d >= 0; d--) {
            for (let h = 0; h < 24; h += 4) {
                for (const s of active) {
                    const ts = new Date(Date.now() - d * 86400000 + h * 3600000);
                    const pm25 = rand(5, 180); const pm10 = rand(10, 250);
                    const aqi = Math.min(Math.round(Math.max(pm25 * 2, pm10 * 0.8, rand(5, 120) * 1.2)), 500);
                    batch.push({ sensor: s._id, timestamp: ts, pm25, pm10, o3: rand(5, 120), no2: rand(5, 200), so2: rand(2, 100), co: rand(0.5, 15), temperature: rand(18, 38), humidity: rand(30, 95), aqi, category: getCat(aqi), dominantPollutant: pollutants[Math.floor(Math.random() * 6)] });
                }
            }
        }
        await AirQualityData.insertMany(batch);
        console.log(`✓ ${batch.length} AQ readings created`);

        await Alert.insertMany([
            { sensor: sensors[1]._id, type: 'threshold_exceeded', severity: 'high', message: 'PM2.5 exceeded 150 at Industrial Zone', pollutant: 'pm25', value: 165, threshold: 150 },
            { sensor: sensors[5]._id, type: 'sensor_offline', severity: 'medium', message: 'Mysuru Hospital sensor offline' },
            { sensor: sensors[6]._id, type: 'hazardous', severity: 'critical', message: 'AQI reached 350+ at Mangaluru Port', pollutant: 'aqi', value: 368, threshold: 300, isRead: true, isResolved: true, resolvedAt: new Date(), resolvedBy: admin._id },
            { sensor: sensors[0]._id, type: 'rapid_change', severity: 'medium', message: 'Rapid AQI increase at Downtown Station', pollutant: 'aqi', value: 180 },
        ]);
        console.log('✓ 4 alerts created');

        // Seed live AQI data for Karnataka cities
        const cities = ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'];
        const liveData = [];
        for (let h = 47; h >= 0; h--) {
            for (const city of cities) {
                liveData.push({ state: 'Karnataka', city, aqi: Math.round(rand(30, 200)), dominantPollutant: pollutants[Math.floor(Math.random() * 6)], pm25: rand(5, 100), pm10: rand(10, 150), co: rand(0.2, 8), no2: rand(5, 80), so2: rand(2, 50), o3: rand(10, 90), temperature: rand(20, 35), humidity: rand(40, 90), sourceAPI: 'WAQI', fetchedAt: new Date(Date.now() - h * 1800000), isLiveData: true });
            }
        }
        await LiveAQIData.insertMany(liveData);
        console.log(`✓ ${liveData.length} live AQI readings created`);

        // Seed system logs
        const logEntries = [];
        for (let i = 0; i < 20; i++) {
            logEntries.push({ type: 'cron_execution', source: 'WAQI_FETCH', message: `Cron job completed: WAQI_FETCH`, details: { citiesFetched: 5, duration: Math.round(rand(500, 3000)) }, level: 'info', createdAt: new Date(Date.now() - i * 600000) });
        }
        logEntries.push({ type: 'api_failure', source: 'WAQI', message: 'API call failed for Hubballi: timeout', details: { city: 'Hubballi', responseTime: 10000 }, level: 'error', createdAt: new Date(Date.now() - 3600000) });
        logEntries.push({ type: 'api_failure', source: 'WAQI', message: 'API call failed for Belagavi: 503', details: { city: 'Belagavi', responseTime: 5200 }, level: 'error', createdAt: new Date(Date.now() - 7200000) });
        logEntries.push({ type: 'system_event', source: 'SERVER', message: 'Server started and connected to MongoDB', level: 'info', createdAt: new Date(Date.now() - 86400000) });
        for (let i = 0; i < 15; i++) {
            const c = cities[i % 5];
            logEntries.push({ type: 'api_success', source: 'WAQI', message: `API call succeeded for ${c}`, details: { city: c, responseTime: Math.round(rand(200, 1500)) }, level: 'info', createdAt: new Date(Date.now() - i * 600000) });
        }
        await SystemLog.insertMany(logEntries);
        console.log(`✓ ${logEntries.length} system logs created`);

        console.log('\n=== Seeding complete! ===');
        console.log('Admin: admin@airquality.com / Admin@123');
        console.log('User:  john@example.com / User@1234');
        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error.message);
        process.exit(1);
    }
}
seed();
