const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const AirQualityData = require('../models/AirQualityData');
const LiveAQIData = require('../models/LiveAQIData');
const Sensor = require('../models/Sensor');
const { protect } = require('../middleware/auth');

// Generate JSON/CSV report
router.get('/generate', protect, async (req, res) => {
    try {
        const { sensor, startDate, endDate, format, source } = req.query;
        let data, stats;

        if (source === 'live') {
            const query = {};
            if (req.query.city) query.city = req.query.city;
            if (startDate || endDate) { query.fetchedAt = {}; if (startDate) query.fetchedAt.$gte = new Date(startDate); if (endDate) query.fetchedAt.$lte = new Date(endDate); }
            data = await LiveAQIData.find(query).sort({ fetchedAt: -1 }).limit(1000);
            stats = await LiveAQIData.aggregate([{ $match: query }, { $group: { _id: null, avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' }, minAqi: { $min: '$aqi' }, avgPm25: { $avg: '$pm25' }, avgPm10: { $avg: '$pm10' }, totalReadings: { $sum: 1 } } }]);
        } else {
            const query = {};
            if (sensor) query.sensor = sensor;
            if (startDate || endDate) { query.timestamp = {}; if (startDate) query.timestamp.$gte = new Date(startDate); if (endDate) query.timestamp.$lte = new Date(endDate); }
            data = await AirQualityData.find(query).populate('sensor', 'sensorId name location').sort({ timestamp: -1 }).limit(1000);
            stats = await AirQualityData.aggregate([{ $match: query }, { $group: { _id: null, avgAqi: { $avg: '$aqi' }, maxAqi: { $max: '$aqi' }, minAqi: { $min: '$aqi' }, avgPm25: { $avg: '$pm25' }, avgPm10: { $avg: '$pm10' }, avgO3: { $avg: '$o3' }, avgNo2: { $avg: '$no2' }, totalReadings: { $sum: 1 } } }]);
        }

        if (format === 'csv') {
            const isLive = source === 'live';
            const headers = isLive
                ? 'Timestamp,City,State,AQI,PM2.5,PM10,O3,NO2,SO2,CO,Temperature,Humidity,Source\n'
                : 'Timestamp,Sensor,Location,AQI,Category,PM2.5,PM10,O3,NO2,SO2,CO,Temperature,Humidity\n';
            const rows = data.map(d => isLive
                ? [d.fetchedAt?.toISOString(), d.city, d.state, d.aqi, d.pm25, d.pm10, d.o3, d.no2, d.so2, d.co, d.temperature || '', d.humidity || '', d.sourceAPI].join(',')
                : [d.timestamp?.toISOString(), d.sensor?.name || '', d.sensor?.location?.name || '', d.aqi, d.category, d.pm25, d.pm10, d.o3, d.no2, d.so2, d.co, d.temperature || '', d.humidity || ''].join(',')
            ).join('\n');
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=air-quality-report.csv');
            return res.send(headers + rows);
        }

        if (format === 'pdf') {
            const doc = new PDFDocument({ margin: 50 });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename=air-quality-report.pdf');
            doc.pipe(res);
            doc.fontSize(20).font('Helvetica-Bold').text('Air Quality Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
            doc.moveDown(2);
            if (stats[0]) {
                doc.fontSize(14).font('Helvetica-Bold').text('Summary Statistics');
                doc.moveDown(0.5);
                doc.fontSize(10).font('Helvetica');
                doc.text(`Total Readings: ${stats[0].totalReadings}`);
                doc.text(`Average AQI: ${Math.round(stats[0].avgAqi)}`);
                doc.text(`Max AQI: ${stats[0].maxAqi}`);
                doc.text(`Min AQI: ${stats[0].minAqi}`);
                doc.text(`Average PM2.5: ${stats[0].avgPm25?.toFixed(2)}`);
                doc.text(`Average PM10: ${stats[0].avgPm10?.toFixed(2)}`);
            }
            doc.moveDown(2);
            doc.fontSize(14).font('Helvetica-Bold').text('Data Records (First 50)');
            doc.moveDown(0.5);
            doc.fontSize(8).font('Helvetica');
            const slice = data.slice(0, 50);
            for (const d of slice) {
                const line = source === 'live'
                    ? `${d.fetchedAt?.toISOString()?.slice(0, 16)} | ${d.city} | AQI: ${d.aqi} | PM2.5: ${d.pm25} | PM10: ${d.pm10}`
                    : `${d.timestamp?.toISOString()?.slice(0, 16)} | ${d.sensor?.name || 'N/A'} | AQI: ${d.aqi} | ${d.category} | PM2.5: ${d.pm25}`;
                doc.text(line);
            }
            doc.end();
            return;
        }

        const summary = stats[0] ? { averageAqi: Math.round(stats[0].avgAqi), maxAqi: stats[0].maxAqi, minAqi: stats[0].minAqi, averagePm25: Number(stats[0].avgPm25?.toFixed(2)), averagePm10: Number(stats[0].avgPm10?.toFixed(2)), totalReadings: stats[0].totalReadings } : null;
        res.json({ success: true, data: { readings: data, summary } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Summary
router.get('/summary', protect, async (req, res) => {
    try {
        const { period } = req.query;
        let dateFilter;
        switch (period) { case 'month': dateFilter = new Date(Date.now() - 30 * 86400000); break; case 'quarter': dateFilter = new Date(Date.now() - 90 * 86400000); break; default: dateFilter = new Date(Date.now() - 7 * 86400000); }
        const dailyAvg = await LiveAQIData.aggregate([
            { $match: { fetchedAt: { $gte: dateFilter } } },
            { $group: { _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$fetchedAt' } }, city: '$city' }, avgAqi: { $avg: '$aqi' }, avgPm25: { $avg: '$pm25' }, count: { $sum: 1 } } },
            { $sort: { '_id.date': 1 } },
        ]);
        const cityPerf = await LiveAQIData.aggregate([
            { $match: { fetchedAt: { $gte: dateFilter } } },
            { $group: { _id: '$city', avgAqi: { $avg: '$aqi' }, readingCount: { $sum: 1 } } },
            { $project: { city: '$_id', avgAqi: { $round: ['$avgAqi', 0] }, readingCount: 1, _id: 0 } },
            { $sort: { avgAqi: -1 } },
        ]);
        res.json({ success: true, data: { dailyAvg, cityPerformance: cityPerf } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
