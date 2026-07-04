const fetch = globalThis.fetch || require('node-fetch');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';

async function register(email, role) {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: role, email, password: 'Vend#12345', role, companyName: 'V' }),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

async function createRfq(poToken) {
  const form = new FormData();
  form.append('title', 'Race RFQ');
  form.append('dueDate', new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString());
  const headers = Object.assign({}, form.getHeaders(), { Authorization: `Bearer ${poToken}` });
  const res = await fetch(`${baseUrl}/api/rfqs`, { method: 'POST', headers, body: form });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

async function submitBid(token, rfqId, amount) {
  const form = new FormData();
  form.append('rfqId', String(rfqId));
  form.append('amount', String(amount));
  form.append('items', JSON.stringify([{ itemId: '1', itemName: 'X', availableQty: 1, unitPrice: 10, deliveryDays: 3 }]));
  form.append('file', Buffer.from('a'), { filename: 'a.txt' });
  const headers = Object.assign({}, form.getHeaders(), { Authorization: `Bearer ${token}` });
  const res = await fetch(`${baseUrl}/api/bids/submit`, { method: 'POST', headers, body: form });
  const text = await res.text().catch(() => '');
  return { status: res.status, body: text };
}

(async () => {
  try {
    const po = await register(`racepo${Date.now()}@test.com`, 'procurement_officer');
    console.log('po register:', po.status, po.body.token ? 'token' : 'no-token');
    const vendor = await register(`racev${Date.now()}@test.com`, 'vendor');
    console.log('vendor register:', vendor.status, vendor.body.token ? 'token' : 'no-token');
    const poToken = po.body.token;
    const vendorToken = vendor.body.token;
    const rfq = await createRfq(poToken);
    console.log('create rfq:', rfq.status, rfq.body.id || rfq.body.rfq?.id);
    const rfqId = rfq.body.id || rfq.body.rfq?.id || 1;
    const p1 = submitBid(vendorToken, rfqId, 100);
    const p2 = submitBid(vendorToken, rfqId, 101);
    const results = await Promise.all([p1, p2]);
    console.log('results statuses:', results.map(r => r.status));
    console.log('results bodies:', results.map(r => r.body));
  } catch (err) {
    console.error(err);
  }
})();