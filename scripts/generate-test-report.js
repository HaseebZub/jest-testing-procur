const fs = require('fs');
const path = require('path');

const input = path.resolve(__dirname, '..', 'reports', 'test-summary.json');
const out = path.resolve(__dirname, '..', 'reports', 'test-report.html');

function safe(s){ return String(s||'').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

let data;
try{
  data = JSON.parse(fs.readFileSync(input, 'utf8'));
}catch(e){
  console.error('Failed to read or parse JSON:', e.message);
  process.exit(2);
}

const {numTotalTests, numPassedTests, numFailedTests, numTotalTestSuites, numPassedTestSuites, numFailedTestSuites, testResults} = data;

function renderSummary(){
  return `
  <div class="summary">
    <div class="card success">
      <div class="num">${numPassedTests}</div>
      <div class="label">Passed</div>
    </div>
    <div class="card danger">
      <div class="num">${numFailedTests}</div>
      <div class="label">Failed</div>
    </div>
    <div class="card info">
      <div class="num">${numTotalTests}</div>
      <div class="label">Total Tests</div>
    </div>
    <div class="card muted">
      <div class="num">${numTotalTestSuites}</div>
      <div class="label">Suites</div>
    </div>
  </div>
  `;
}

function renderSuites(){
  const suites = testResults || [];
  return suites.map(s => {
    const failed = s.status === 'failed';
    const title = safe(s.name || s.message || 'Test Suite');
    const duration = s.endTime && s.startTime ? Math.max(0, s.endTime - s.startTime) : '';
    const assertions = s.assertionResults || [];
    const passed = assertions.filter(a=>a.status==='passed').length;
    const failedCount = assertions.filter(a=>a.status==='failed').length;

    const rows = assertions.map(a => `
      <div class="test-row ${a.status}">
        <div class="test-title">${safe(a.fullName)}</div>
        <div class="test-status">${a.status.toUpperCase()}</div>
      </div>
      ${a.failureMessages && a.failureMessages.length ? `<pre class="failure">${safe(a.failureMessages.join('\n'))}</pre>` : ''}
    `).join('');

    return `
      <section class="suite ${failed ? 'failed' : 'passed'}">
        <header>
          <div class="suite-title">${title}</div>
          <div class="suite-meta">${passed} passed / ${failedCount} failed • ${duration}ms</div>
        </header>
        <div class="tests">${rows}</div>
      </section>
    `;
  }).join('\n');
}

const html = `
<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Test Report</title>
<style>
  :root{--bg:#0f1724;--card:#0b1220;--muted:#94a3b8;--accent:#7c3aed;--success:#10b981;--danger:#ef4444;--glass: rgba(255,255,255,0.03)}
  body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial;background:linear-gradient(135deg,#071126 0%, #0b1220 100%);color:#e6eef8;margin:0;padding:36px}
  .container{max-width:1100px;margin:0 auto}
  h1{margin:0 0 12px;font-weight:700}
  .summary{display:flex;gap:16px;margin:18px 0 28px}
  .card{flex:1;padding:18px;border-radius:12px;background:var(--glass);box-shadow:0 6px 18px rgba(2,6,23,0.6);display:flex;flex-direction:column;align-items:flex-start}
  .card .num{font-size:28px;font-weight:700}
  .card .label{font-size:12px;color:var(--muted)}
  .card.success{border-left:4px solid var(--success)}
  .card.danger{border-left:4px solid var(--danger)}
  .card.info{border-left:4px solid var(--accent)}
  .card.muted{border-left:4px solid #64748b}
  section.suite{background:rgba(255,255,255,0.02);border-radius:10px;padding:12px;margin-bottom:12px}
  section.suite header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
  .suite-title{font-weight:600}
  .suite-meta{font-size:12px;color:var(--muted)}
  .test-row{display:flex;justify-content:space-between;padding:10px;border-radius:8px;margin:6px 0;background:linear-gradient(90deg, rgba(255,255,255,0.012), transparent)}
  .test-row.passed{border-left:4px solid var(--success)}
  .test-row.failed{border-left:4px solid var(--danger)}
  .test-title{flex:1;padding-right:12px}
  .test-status{min-width:80px;text-transform:uppercase;font-weight:700;color:#fff}
  pre.failure{background:#05060a;color:#ffdede;padding:10px;border-radius:8px;overflow:auto;margin:8px 0}
  footer{margin-top:24px;color:var(--muted);font-size:13px}
  @media (max-width:700px){.summary{flex-direction:column}}
</style>
</head>
<body>
<div class="container">
  <h1>Automated Test Report</h1>
  ${renderSummary()}
  ${renderSuites()}
  <footer>Generated: ${new Date().toLocaleString()}</footer>
</div>
</body>
</html>
`;

try{
  fs.writeFileSync(out, html, 'utf8');
  console.log('Wrote', out);
}catch(e){
  console.error('Failed to write HTML:', e.message);
  process.exit(3);
}
