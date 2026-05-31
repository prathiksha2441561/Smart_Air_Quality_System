# Smart Air Quality Monitoring System v2.0
### SaaS-Level Platform — Karnataka, India

A comprehensive full-stack air quality monitoring SaaS platform with real-time WAQI API integration, Leaflet maps, advanced analytics, and security hardening.

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🌐 **Live WAQI Integration** | Real-time data for 5 Karnataka cities via WAQI API |
| 🗺️ **Leaflet Map** | Dark-themed interactive map with AQI-colored markers |
| 📊 **AQI Gauge** | Animated SVG gauge with EPA color coding |
| 📈 **Advanced Analytics** | 24h trends, weekly comparison, moving average forecast |
| 🔐 **Security Hardened** | JWT + refresh tokens, account lock, input sanitization |
| 📄 **PDF/CSV Reports** | Server-generated PDF reports and CSV export |
| 🐳 **Docker Ready** | Dockerfile + docker-compose.yml included |
| ⏱️ **Cron Scheduler** | node-cron fetches WAQI data every 10 minutes |
| 🏥 **Health Advisory** | Context-aware health recommendations per AQI level |
| 🔄 **Auto-Refresh** | Dashboard auto-refreshes every 60 seconds |

## 📁 Project Structure

```
smart-air-quality-system/
├── client/                     # React Frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── components/         # AQIGauge, AQIMap, Skeletons, Layout, Sidebar
│   │   ├── context/            # AuthContext (refresh tokens)
│   │   ├── pages/              # 8 pages: Landing, Login, Register, Admin,
│   │   │                       #   UserDashboard, LiveMap, Analytics, Reports
│   │   └── utils/              # API client (auto-refresh), helpers
│   ├── Dockerfile              # Multi-stage build for production
│   └── nginx.conf              # Nginx config for containers
├── server/                     # Node.js Backend (Express + MongoDB)
│   ├── src/
│   │   ├── models/             # User, Sensor, AirQualityData, Alert,
│   │   │                       #   LiveAQIData, RefreshToken
│   │   ├── routes/             # 8 route files including liveAqi, analytics
│   │   ├── services/           # WAQI service + cron scheduler
│   │   └── middleware/         # JWT auth + role authorization
│   └── package.json
├── database/                   # MongoDB setup & seed
├── postman/                    # Postman API collection
├── documentation/              # PSD-II Project Report
├── Dockerfile                  # Backend Docker
├── docker-compose.yml          # Full stack orchestration
└── .env.example                # Environment template
```

## ⚙️ Quick Start

### 1. Setup Environment
```bash
copy .env.example .env
```
Edit `.env` and set your `WAQI_API_KEY` (get free key at https://aqicn.org/data-platform/token/)

### 2. Database Setup
```bash
mongosh < database/setup.js
cd server && npm install && node src/seed.js
```

### 3. Start Backend
```bash
cd server && npm run dev
```

### 4. Start Frontend (new terminal)
```bash
cd client && npm install && npm run dev
```

### 5. Open Browser → http://localhost:5173

## 🐳 Docker
```bash
docker-compose up --build
```

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@airquality.com | Admin@123 |
| **User** | john@example.com | User@1234 |

## 🌍 Karnataka Cities Monitored

Bengaluru • Mysuru • Mangaluru • Hubballi • Belagavi

## 🛡️ Security Features

- JWT with 15-min expiry + 7-day refresh tokens
- Account lock after 5 failed login attempts (30 min)
- Strong password policy (uppercase + lowercase + number)
- bcrypt 12 rounds, Helmet, CORS, rate limiting, mongo-sanitize

## 📄 License

Built for PSD-II Academic Evaluation | v2.0
