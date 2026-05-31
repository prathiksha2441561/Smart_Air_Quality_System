# PSD-II Project Report
# Smart Air Quality Monitoring System — Enterprise SaaS Platform v2.1
**Karnataka Real-Time AQI Monitoring with AI Risk Classification**

---

## 1. Abstract

The Smart Air Quality Monitoring System v2.1 is an enterprise-level SaaS web application for real-time air quality monitoring across Karnataka, India. It integrates the World Air Quality Index (WAQI) API via automated cron scheduling, provides live AQI data for Bengaluru, Mysuru, Mangaluru, Hubballi, and Belagavi, and features AI-based risk classification with trend detection. The platform includes interactive Leaflet.js maps, animated AQI gauges, city comparison modules, moving-average forecasting, a system health dashboard with data integrity logging, user notification preferences, and comprehensive accessibility support. Security includes JWT with refresh token rotation, account lockout, and input sanitization. Reports support CSV and server-generated PDF export. Built with React 18, Vite, Tailwind CSS, Node.js, Express, MongoDB, and Socket.io.

---

## 2. Problem Statement

Despite rising air pollution in Indian cities, citizens lack access to real-time localized AQI data, meaningful trend analysis, health-context recommendations, and city comparison tools. Karnataka's rapidly urbanizing cities need an integrated monitoring solution with AI-powered risk assessment, system health monitoring, and enterprise notification capabilities.

---

## 3. Objectives

1. Integrate WAQI API for real-time AQI data from 5 Karnataka cities
2. Implement AI-based risk classification with severity scoring and trend detection
3. Build city comparison module (side-by-side, today vs yesterday, weekly)
4. Create system health dashboard with cron monitoring, API stats, and logs
5. Implement data integrity logging architecture
6. Build user notification preferences with AQI threshold alerts
7. Add accessibility features (high contrast, large text, ARIA)
8. Enable PDF/CSV report generation
9. Containerize with Docker

---

## 4. Scope

### In Scope
- Live WAQI API integration with caching and fallback
- AI risk classification (6 levels, trend detection, severity scoring)
- City comparison module (side-by-side, temporal, weekly)
- System health monitoring (uptime, memory, DB, cron, API stats)
- Data integrity logging (SystemLog collection)
- User notification preferences (threshold, cities, channels)
- Accessibility (high contrast, large text, ARIA, reduced motion)
- PDF/CSV export, Docker containerization, Postman collection

### Out of Scope
- Physical IoT sensors, native mobile apps, ML deep learning, government compliance

---

## 5. System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     CLIENT (React 18 SPA)                        │
│                                                                  │
│  Dashboard│LiveMap│Compare│Analytics│Reports│Notifications│Health │
│                                                                  │
│  AccessibilityContext (High Contrast + Large Text)               │
│  AuthContext (JWT Refresh Token Rotation)                         │
│  React + Vite + Tailwind + Chart.js + Leaflet + Framer Motion    │
└────────────────────────┬─────────────────────────────────────────┘
                         │ HTTP / WebSocket
                         ▼
┌──────────────────────────────────────────────────────────────────┐
│                    SERVER (Node.js + Express)                     │
│                                                                  │
│  Routes: auth, users, sensors, airQuality, alerts, reports,      │
│          liveAqi, analytics, comparison, adminAnalytics,          │
│          notifications, systemHealth, logs                        │
│                                                                  │
│  Services: waqiService (cron+cache), loggerService, cronScheduler│
│  Utils: riskClassifier (AI classification + trend detection)      │
│  Middleware: Helmet, CORS, Rate Limit, mongo-sanitize, JWT auth   │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────────┐
│                    DATABASE (MongoDB)                             │
│                                                                  │
│  Users│Sensors│AirQualityData│Alerts│LiveAQIData│RefreshTokens   │
│  SystemLogs│NotificationPreferences                              │
└──────────────────────────────────────────────────────────────────┘
```

---

## 6. AI-Based Risk Classification

### Classification Algorithm
The system classifies AQI readings into 6 risk levels with corresponding severity scores, colors, recommended actions, and health impact descriptions:

| AQI Range | Risk Level | Severity | Badge | Action |
|-----------|-----------|----------|-------|--------|
| 0-50 | Low | 1/6 | safe | No action needed |
| 51-100 | Moderate | 2/6 | caution | Monitor sensitive groups |
| 101-150 | Elevated | 3/6 | warning | Reduce outdoor activity for sensitive groups |
| 151-200 | High | 4/6 | danger | Limit outdoor exposure for all |
| 201-300 | Severe | 5/6 | severe | Avoid outdoor activity |
| 301-500 | Critical | 6/6 | critical | Stay indoors, use air purifiers |

### Trend Detection
The system compares current AQI with previous reading to detect trends:
- **↑↑ Rapidly worsening** — AQI increase > 20
- **↑ Gradually worsening** — AQI increase 5-20
- **→ Stable** — AQI change < 5
- **↓ Gradually improving** — AQI decrease 5-20
- **↓↓ Rapidly improving** — AQI decrease > 20

### Overall Risk Score
Combined severity + trend direction scored on 0-10 scale, enabling risk-based decision making.

---

## 7. System Health Monitoring

### Monitored Metrics
| Metric | Source | Update Frequency |
|--------|--------|-----------------|
| Server Uptime | `process.uptime()` | Real-time |
| Memory Usage | `os.totalmem() / os.freemem()` | Real-time |
| Node.js Version | `process.version` | Static |
| Database Status | `mongoose.connection.readyState` | Real-time |
| Last Cron Execution | `waqiService.getCronStats()` | Every 10 min |
| Cron Duration | Tracked per execution | Every 10 min |
| API Success Rate | `SystemLog` aggregation | 24h rolling |
| API Response Time | `SystemLog` avg/min/max | 24h rolling |

---

## 8. Data Integrity Logging Architecture

### SystemLog Collection Schema
```
{ type, source, message, details, level, responseTime, city, timestamps }
```

### Log Types
| Type | Level | Description |
|------|-------|-------------|
| `cron_execution` | info | Cron job start/completion with duration |
| `api_success` | info | Successful WAQI API call with response time |
| `api_failure` | error | Failed API call with error details |
| `error` | error/critical | Application errors |
| `auth_failure` | warn | Failed login attempts |
| `system_event` | info | Server startup, DB connection events |

### Log Flow
```
WAQI Service → loggerService → SystemLog (MongoDB)
     ↓                              ↓
  node-cache                  Admin Dashboard
  (fallback)                  (filterable table)
```

---

## 9. City Comparison Module

### Features
1. **Side-by-side comparison** — Two cities with AQI gauges and AI risk badges
2. **Today vs Yesterday** — Avg/Max/Min AQI change with trend indicator
3. **Weekly Comparison** — 7-day line chart overlay
4. **Risk Classification Table** — All 5 cities with severity scores

### API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/comparison/cities` | GET | Compare two cities with risk reports |
| `/api/comparison/today-vs-yesterday` | GET | Temporal comparison |
| `/api/comparison/weekly` | GET | 7-day aggregated comparison |
| `/api/comparison/risk` | GET | AI risk classification for all cities |

---

## 10. Notification Preferences

### User-Configurable Settings
| Setting | Type | Default |
|---------|------|---------|
| Enable/Disable | Boolean | true |
| AQI Threshold | Number (0-500) | 150 |
| Alert Cities | Array | All 5 cities |
| Push Alerts | Boolean | true |
| Email Alerts | Boolean | false |
| Daily Digest | Boolean | false |

### Alert Flow
```
node-cron (10 min) → WAQI Fetch → Check AQI vs User Thresholds
                                        ↓
                              Socket.io 'aqiAlert' event
                              (simulated email for testing)
```

---

## 11. Accessibility Features

### Implementation
| Feature | Implementation | Activation |
|---------|---------------|------------|
| High Contrast | CSS class `high-contrast` on `<html>` | Sidebar toggle |
| Large Text | CSS class `large-text` on `<html>` | Sidebar toggle |
| ARIA Labels | `aria-label`, `aria-pressed`, `role` attributes | Always active |
| Focus Visible | `:focus-visible` outline styling | Keyboard navigation |
| Reduced Motion | `prefers-reduced-motion` media query | OS setting |
| Skip to Content | `.skip-to-content` link | Tab key |

### Persistence
User preferences stored in `localStorage` and restored on page load via `AccessibilityContext`.

---

## 12. Database Schema (Updated)

### New Collections

**SystemLog**
| Field | Type | Index |
|-------|------|-------|
| type | String (enum) | ✓ (compound: type+createdAt) |
| source | String | |
| message | String | |
| details | Mixed | |
| level | String (enum) | ✓ |
| createdAt | Date | ✓ |

**NotificationPreference**
| Field | Type | Constraints |
|-------|------|-------------|
| user | ObjectId | Unique, Ref→User |
| enabled | Boolean | Default: true |
| aqiThreshold | Number | 0-500, Default: 150 |
| alertCities | [String] | Default: all 5 cities |
| emailAlerts | Boolean | Default: false |
| pushAlerts | Boolean | Default: true |
| dailyDigest | Boolean | Default: false |

---

## 13. Advanced Admin Analytics

The admin analytics endpoint provides:
- **Most polluted city** (weekly aggregate)
- **Average AQI per city** with PM2.5/PM10 breakdowns
- **Alert statistics** (total, unresolved, critical)
- **Total live data entries** (all-time and today)
- **User/sensor counts** (total, active, admin)
- **Error statistics** (today's errors, total logs)
- **7-day AQI trend** (overall daily average)

---

## 14. Technologies Used

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | UI framework + build tool |
| Frontend | Tailwind CSS | Utility-first styling |
| Frontend | Leaflet + react-leaflet | Interactive maps |
| Frontend | Chart.js + react-chartjs-2 | Data visualization |
| Frontend | Framer Motion | Animations |
| Backend | Node.js + Express | API server |
| Backend | Mongoose | MongoDB ODM |
| Backend | Socket.io | Real-time WebSocket |
| Backend | node-cron | Scheduled tasks |
| Backend | node-cache | In-memory caching |
| Backend | PDFKit | PDF generation |
| Backend | JWT + bcrypt | Auth + security |
| Database | MongoDB | NoSQL database |
| DevOps | Docker + docker-compose | Containerization |

---

## 15. Module Summary

| Module | Pages | Key Features |
|--------|-------|-------------|
| Auth | Login, Register | JWT refresh rotation, account lock, strong password |
| User Dashboard | Dashboard | Live AQI, gauge, trends, health advisory, auto-refresh |
| Live Map | Map | Leaflet, dark CARTO, color-coded markers, popups |
| City Comparison | Compare | Side-by-side gauges, AI risk table, weekly chart |
| Analytics | Analytics | 24h trend, forecast, weekly comparison, city performance |
| Reports | Reports | PDF/CSV export, city filter, print view |
| Notifications | Settings | AQI threshold, city selection, email test |
| Admin Dashboard | Admin | Advanced analytics, charts, city performance table |
| System Health | Health | Uptime, memory, DB, cron, API stats, filterable logs |
| Accessibility | Sidebar | High contrast, large text, ARIA |

---

## 16. Future Enhancements

1. **Machine Learning AQI Prediction** — LSTM/ARIMA models
2. **Real Email Integration** — SendGrid/AWS SES
3. **Mobile Applications** — React Native
4. **IoT Sensor Integration** — Direct hardware connectivity
5. **Multi-State Expansion** — All Indian states
6. **Geofencing Alerts** — Location-based notifications
7. **Progressive Web App** — Offline support
8. **Government Data Integration** — CPCB/KSPCB sources
9. **Audit Trail** — Full user action logging
10. **Multi-language Support** — Kannada, Hindi, English

---

## 17. Conclusion

The Smart Air Quality Monitoring System v2.1 represents a production-grade enterprise SaaS platform. Key achievements include AI-based risk classification with trend detection, comprehensive system health monitoring with data integrity logging, city comparison analytics, user notification preferences, and full accessibility support. The modular architecture with 8 MongoDB collections, 13 API route files, and 11 frontend pages ensures the platform is extensible and maintainable.

---

*Prepared for PSD-II Academic Evaluation*
*Smart Air Quality Monitoring System v2.1 — Enterprise SaaS Platform*
*© 2024*
