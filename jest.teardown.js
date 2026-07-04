module.exports = async () => {
  const seed = require('./tests/helpers/seed');
  await seed.cleanAll();
  const db = require('./tests/helpers/db');
  await db.disconnect();
  console.log('\n🧹 Test DB cleaned and disconnected\n');
};
