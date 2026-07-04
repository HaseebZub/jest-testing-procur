require('dotenv').config({ path: '.env.test' });
module.exports = async () => {
  const db = require('./tests/helpers/db');
  await db.connect();
  await db.runMigrations();
  const seed = require('./tests/helpers/seed');
  await seed.seedAll();
  console.log('\n✅ Test DB connected and seeded\n');
};
