const fs = require('fs');
const path = require('path');

const dir = path.join(process.cwd(), 'test-screenshots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

async function save(testId, route, res) {
  try {
    const method = (res.request && res.request.method) || 'UNKNOWN';
    const timestamp = Date.now();
    const fileName = `${testId}_${route.replace(/\s|\//g, '_')}_${timestamp}.json`;
    const filePath = path.join(dir, fileName);
    const payload = {
      testId,
      route,
      method,
      statusCode: res.status || res.statusCode,
      responseBody: res.body || res.text || null,
      timestamp,
    };
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
  } catch (err) {
    // don't fail tests for screenshot errors
    console.error('screenshot.save error', err.message);
  }
}

module.exports = { save };
