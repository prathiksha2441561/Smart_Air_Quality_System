const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { startCronJobs } = require('./services/cronScheduler');
const logger = require('./services/loggerService');

dotenv.config({ path: '../.env.example' });
if (!process.env.MONGODB_URI) dotenv.config({ path: './.env' });

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] },
});

app.set('io', io);

connectDB().then(() => {
    startCronJobs(io);
    logger.systemEvent('SERVER', 'Server started and connected to MongoDB');
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(mongoSanitize());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, max: parseInt(process.env.RATE_LIMIT_MAX) || 200, message: { error: 'Too many requests' } });
app.use('/api/', limiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/sensors', require('./routes/sensors'));
app.use('/api/air-quality', require('./routes/airQuality'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/live-aqi', require('./routes/liveAqi'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/system-health', require('./routes/systemHealth'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/comparison', require('./routes/comparison'));
app.use('/api/admin-analytics', require('./routes/adminAnalytics'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '2.1.0' }));

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    logger.error('SERVER', err.message, { stack: err.stack });
    res.status(err.statusCode || 500).json({ success: false, error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server v2.1 running on port ${PORT}`));

module.exports = { app, server, io };
