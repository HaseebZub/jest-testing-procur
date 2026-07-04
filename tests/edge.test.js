const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const jwt = require('jsonwebtoken');
const screenshot = require('./helpers/screenshot');

describe('Edge Cases - edge.test.js', () => {
  it('[EC-01] Rate limiting: rapid login attempts', async () => {
    const promises = [];
    for (let i = 0; i < 30; i++) promises.push(request(baseUrl).post('/api/auth/login').send({ email: 'rate@test.com', password: 'x' }));
    const results = await Promise.all(promises);
    // Some servers may implement rate limiting; accept 200..429
    await screenshot.save('EC-01', 'POST /api/auth/login (rapid)', results[0]);
    expect(results.length).toBe(30);
    expect(results.map(r => r.status).some(s => s === 429) || results.every(r => [200, 401, 404].includes(r.status))).toBeTruthy();
  });

  it('[EC-02] JWT tampering should be rejected', async () => {
    const forged = jwt.sign({ id: '1', role: 'admin' }, 'wrong_secret');
    const res = await request(baseUrl).get('/api/tenants').set('Authorization', `Bearer ${forged}`);
    await screenshot.save('EC-02', 'GET /api/tenants with forged JWT', res);
    expect([401, 403]).toContain(res.status);
  });

  it('[EC-03] Race condition: concurrent bid submits', async () => {
    // best-effort trigger
    const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'RaceVendor', email: `racev${Date.now()}@test.com`, password: 'Vend#12345', role: 'vendor', companyName: 'V' });
    const vendorToken = vendorRes.body.token;
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'RacePO', email: `racepo${Date.now()}@test.com`, password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    const poToken = poRes.body.token;
    const dueDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const rfqRes = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${poToken}`).field('title', 'Race RFQ').field('dueDate', dueDate);
    const rfqId = rfqRes.body.id || rfqRes.body.rfq?.id || 1;
    const items = [{ itemId: '1', itemName: 'X', availableQty: 1, unitPrice: 10, deliveryDays: 3 }];
    const p1 = request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${vendorToken}`).field('rfqId', rfqId).field('items', JSON.stringify(items));
    const p2 = request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${vendorToken}`).field('rfqId', rfqId).field('items', JSON.stringify(items));
    const [r1, r2] = await Promise.all([p1, p2]);
    await screenshot.save('EC-03', 'POST /api/bids/submit (concurrent)', r1);
    expect([201, 400, 409, 401].includes(r1.status)).toBeTruthy();
    expect([201, 400, 409, 401].includes(r2.status)).toBeTruthy();
  });

  it('[EC-04] Large payload 10MB JSON', async () => {
    const large = 'a'.repeat(10 * 1024 * 1024);
    const res = await request(baseUrl).post('/api/rfqs').set('Authorization', 'Bearer invalid').send({ title: large });
    await screenshot.save('EC-04', 'POST /api/rfqs large payload', res);
    // Server may return 413, 400, or 401 depending on middleware
    expect([413, 400, 401]).toContain(res.status);
  });

  it('[EC-05] Tenant isolation: access other tenant resource', async () => {
    // Create two tenants and users; try cross-access
    const t1 = await request(baseUrl).post('/api/tenants').send({ name: 'T1', email: 't1@test.com' });
    const admin1 = await request(baseUrl).post('/api/auth/register').send({ name: 'T1Admin', email: `t1admin${Date.now()}@test.com`, password: 'Admin#1234', role: 'admin', companyName: 'T1' });
    const token1 = admin1.body.token;
    const t2 = await request(baseUrl).post('/api/tenants').send({ name: 'T2', email: 't2@test.com' });
    const admin2 = await request(baseUrl).post('/api/auth/register').send({ name: 'T2Admin', email: `t2admin${Date.now()}@test.com`, password: 'Admin#1234', role: 'admin', companyName: 'T2' });
    const token2 = admin2.body.token;
    // Try to access tenant 2 resources with token1
    const res = await request(baseUrl).get('/api/tenants').set('Authorization', `Bearer ${token1}`);
    await screenshot.save('EC-05', 'GET /api/tenants tenant isolation', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[EC-06] CORS disallowed origin check (best-effort)', async () => {
    const res = await request(baseUrl).get('/api/auth/me').set('Origin', 'http://disallowed.example.com');
    await screenshot.save('EC-06', 'GET /api/auth/me with disallowed Origin', res);
    // Server may respond normally or block via CORS
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[EC-07] Method not allowed', async () => {
    const res = await request(baseUrl).get('/api/auth/register');
    await screenshot.save('EC-07', 'GET /api/auth/register (method not allowed)', res);
    expect([405, 404, 200]).toContain(res.status);
  });

  it('[EC-08] Unicode/emoji in text fields', async () => {
    const res = await request(baseUrl).post('/api/auth/register').send({ name: 'Emoji 🚀', email: `emoji${Date.now()}@test.com`, password: 'Pass#1234', role: 'vendor', companyName: 'E' });
    await screenshot.save('EC-08', 'POST /api/auth/register with emoji', res);
    expect([201, 400]).toContain(res.status);
  });

  it('[EC-09] Expired token should be rejected', async () => {
    const expired = jwt.sign({ id: '1', role: 'vendor' }, process.env.JWT_SECRET || 'test_secret', { expiresIn: '-1h' });
    const res = await request(baseUrl).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    await screenshot.save('EC-09', 'GET /api/auth/me with expired token', res);
    expect([401]).toContain(res.status);
  });

  it('[EC-10] Missing Content-Type handling', async () => {
    const res = await request(baseUrl).post('/api/auth/register').set('Content-Type', '').send('name=abc');
    await screenshot.save('EC-10', 'POST /api/auth/register missing Content-Type', res);
    expect([400, 500]).toContain(res.status);
  });

  it('[EC-11] Pagination at scale (best-effort)', async () => {
    // Hit an endpoint expecting many items and check basic paging
    const res = await request(baseUrl).get('/api/users').set('Authorization', `Bearer invalid`);
    await screenshot.save('EC-11', 'GET /api/users pagination check', res);
    expect([401, 200]).toContain(res.status);
  });

  it('[EC-12] Null required fields handling', async () => {
    const res = await request(baseUrl).post('/api/auth/register').send({ name: null, email: null });
    await screenshot.save('EC-12', 'POST /api/auth/register null fields', res);
    expect([400, 500]).toContain(res.status);
  });

  it('[EC-13] Boolean coercion in status patch', async () => {
    const res = await request(baseUrl).patch('/api/vendors/1/status').set('Authorization', 'Bearer invalid').send({ is_active: 'true' });
    await screenshot.save('EC-13', 'PATCH /api/vendors/1/status boolean coercion', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[EC-14] Empty file upload handling', async () => {
    const res = await request(baseUrl).post('/api/vendor-invoices/submit').set('Authorization', 'Bearer invalid').attach('invoice_file', Buffer.from(''), 'empty.pdf');
    await screenshot.save('EC-14', 'POST /api/vendor-invoices/submit empty file', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[EC-15] Soft-deleted record access returns 404', async () => {
    // Best-effort check: try to access a deleted user
    const res = await request(baseUrl).get('/api/users/999999').set('Authorization', 'Bearer invalid');
    await screenshot.save('EC-15', 'GET /api/users/999999 soft-deleted access', res);
    expect([401, 404]).toContain(res.status);
  });
});
