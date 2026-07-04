const fs = require('fs');
const path = require('path');

const dir = path.join(process.cwd(), '..', 'test-screenshots');
const out = path.join(process.cwd(), '..', 'test-summary.json');

function readAll() {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  return files.map(f => {
    const content = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return Object.assign({ file: f }, content);
  });
}

function summarize() {
  const all = readAll();
  const rows = all.map(r => {
    const status = r.statusCode < 400 ? 'PASS' : 'FAIL';
    return {
      TestID: r.testId,
      Route: r.route,
      Method: r.method,
      StatusCode: r.statusCode,
      Status: status,
      Time: new Date(r.timestamp).toISOString(),
    };
  });
  // Print table
  console.table(rows);
  fs.writeFileSync(out, JSON.stringify(all, null, 2), 'utf8');
  console.log('Wrote', out);
}

if (require.main === module) summarize();

module.exports = { summarize };
