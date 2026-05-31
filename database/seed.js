// Database seed for mongosh — Note: Use 'node src/seed.js' from server/ for proper password hashing
// This script inserts basic structure; use the Node.js seeder for full data
// Run: cd server && npm install && node src/seed.js
use('smart_air_quality');
print('NOTE: For proper password hashing, run from server folder:');
print('  cd server && node src/seed.js');
print('');
print('This mongosh script only creates placeholder data.');
print('Passwords will NOT work for login if inserted this way.');
print('Use the Node.js seeder instead.');
