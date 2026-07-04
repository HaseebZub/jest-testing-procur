const fs = require('fs');
const path = require('path');

const input = path.resolve(__dirname, '..', 'reports', 'test-summary.json');
const outJson = path.resolve(__dirname, '..', 'reports', 'test-passed-only.json');
const outTxt = path.resolve(__dirname, '..', 'reports', 'test-passed-only.txt');

function safe(s){ return String(s||''); }

let data;
try{
  data = JSON.parse(fs.readFileSync(input, 'utf8'));
}catch(e){
  console.error('Failed to read or parse JSON:', e.message);
  process.exit(2);
}

const suites = data.testResults || [];
const passed = [];

for(const s of suites){
  const assertions = s.assertionResults || [];
  for(const a of assertions){
    if(a.status === 'passed'){
      passed.push({
        fullName: a.fullName || a.title || '(unknown)',
        title: a.title || '',
        ancestorTitles: a.ancestorTitles || [],
        duration: a.duration || null
      });
    }
  }
}

const summary = {
  totalTests: data.numTotalTests || 0,
  totalPassed: data.numPassedTests || passed.length,
  totalFailed: data.numFailedTests || 0,
  totalSuites: data.numTotalTestSuites || (data.testResults||[]).length,
  generatedAt: new Date().toISOString()
};

try{
  fs.writeFileSync(outJson, JSON.stringify({summary, passed}, null, 2), 'utf8');
  const lines = passed.map(p => `${p.fullName}`);
  fs.writeFileSync(outTxt, lines.join('\n'), 'utf8');
  console.log('Wrote', outJson, 'and', outTxt);
}catch(e){
  console.error('Failed to write outputs:', e.message);
  process.exit(3);
}
