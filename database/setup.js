// Database Setup for mongosh
// Run: mongosh < database/setup.js
use('smart_air_quality');
db.users.drop(); db.sensors.drop(); db.airqualitydatas.drop(); db.alerts.drop(); db.liveaqidatas.drop(); db.refreshtokens.drop();
print('--- Creating Collections ---');
db.createCollection('users'); print('✓ users');
db.createCollection('sensors'); print('✓ sensors');
db.createCollection('airqualitydatas'); print('✓ airqualitydatas');
db.createCollection('alerts'); print('✓ alerts');
db.createCollection('liveaqidatas'); print('✓ liveaqidatas');
db.createCollection('refreshtokens'); print('✓ refreshtokens');
print('\n--- Creating Indexes ---');
db.users.createIndex({ email: 1 }, { unique: true }); print('✓ users.email unique');
db.sensors.createIndex({ sensorId: 1 }, { unique: true }); db.sensors.createIndex({ 'location.name': 1 }); db.sensors.createIndex({ status: 1 }); print('✓ sensors indexes');
db.airqualitydatas.createIndex({ sensor: 1, timestamp: -1 }); db.airqualitydatas.createIndex({ timestamp: -1 }); db.airqualitydatas.createIndex({ aqi: 1 }); db.airqualitydatas.createIndex({ category: 1 }); print('✓ airqualitydatas indexes');
db.alerts.createIndex({ sensor: 1, createdAt: -1 }); db.alerts.createIndex({ isRead: 1 }); db.alerts.createIndex({ severity: 1 }); print('✓ alerts indexes');
db.liveaqidatas.createIndex({ city: 1, fetchedAt: -1 }); db.liveaqidatas.createIndex({ fetchedAt: -1 }); db.liveaqidatas.createIndex({ state: 1 }); print('✓ liveaqidatas indexes');
db.refreshtokens.createIndex({ user: 1 }); db.refreshtokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); print('✓ refreshtokens indexes');
print('\n=== Setup complete ===');
