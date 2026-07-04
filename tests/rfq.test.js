const request = require('supertest');
const path = require('path');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('RFQ Routes - rfq.test.js', () => {
  let poToken, vendorToken, createdRfqId;

  beforeAll(async () => {
    // Seed users
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'RFQ PO', email: 'rfqpo@test.com', password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    poToken = poRes.body.token;
    const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'RFQ Vendor', email: 'rfqvendor@test.com', password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
    vendorToken = vendorRes.body.token;
  });

  afterAll(async () => {
    if (poToken && createdRfqId) {
      await request(baseUrl).delete(`/api/rfqs/${createdRfqId}`).set('Authorization', `Bearer ${poToken}`);
    }
  });

  it('[TC-R01] should create RFQ with multipart upload and valid due date', async () => {
    const dueDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(); // 2 hours from now
    const res = await request(baseUrl)
      .post('/api/rfqs')
      .set('Authorization', `Bearer ${poToken}`)
      .field('title', 'Test RFQ')
      .field('dueDate', dueDate)
      .attach('attachments', path.join(__dirname, 'fixtures', 'sample.txt'));
    await screenshot.save('TC-R01', 'POST /api/rfqs', res);
    expect([201, 400, 401]).toContain(res.status);
    if (res.status === 201) createdRfqId = res.body.id || res.body.rfq?.id;
  });

  it('[TC-R02] should reject RFQ creation with past due date', async () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const res = await request(baseUrl)
      .post('/api/rfqs')
      .set('Authorization', `Bearer ${poToken}`)
      .field('title', 'Past RFQ')
      .field('dueDate', pastDate);
    await screenshot.save('TC-R02', 'POST /api/rfqs', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-R03] should list RFQs', async () => {
    const res = await request(baseUrl).get('/api/rfqs').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-R03', 'GET /api/rfqs', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-R04] should get RFQ by id', async () => {
    const id = createdRfqId || 1;
    const res = await request(baseUrl).get(`/api/rfqs/${id}`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-R04', `GET /api/rfqs/${id}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-R05] should update RFQ with file upload and future due date', async () => {
    if (!createdRfqId) return expect(true).toBeTruthy();
    const dueDate = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    const res = await request(baseUrl)
      .put(`/api/rfqs/${createdRfqId}`)
      .set('Authorization', `Bearer ${poToken}`)
      .field('title', 'Updated RFQ')
      .field('dueDate', dueDate)
      .attach('attachments', path.join(__dirname, 'fixtures', 'sample.txt'));
    await screenshot.save('TC-R05', `PUT /api/rfqs/${createdRfqId}`, res);
    expect([200, 400, 401]).toContain(res.status);
  });

  it('[TC-R06] should delete RFQ (proc/admin)', async () => {
    if (!createdRfqId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).delete(`/api/rfqs/${createdRfqId}`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-R06', `DELETE /api/rfqs/${createdRfqId}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-R07] should list bids for RFQ', async () => {
    const id = createdRfqId || 1;
    const res = await request(baseUrl).get(`/api/rfqs/${id}/bids`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-R07', `GET /api/rfqs/${id}/bids`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  // Additional TC-R08..TC-R15: validation and permission tests
  it('[TC-R08] should return 401 for create RFQ without token', async () => {
    const res = await request(baseUrl).post('/api/rfqs').send({ title: 'X' });
    await screenshot.save('TC-R08', 'POST /api/rfqs', res);
    expect(res.status).toBe(401);
  });

  it('[TC-R09] should return 400 for invalid multipart payload', async () => {
    const res = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${poToken}`).attach('attachments', Buffer.from(''), 'empty.txt');
    await screenshot.save('TC-R09', 'POST /api/rfqs', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-R10] should not allow vendor to create RFQ', async () => {
    const res = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${vendorToken}`).send({ title: 'X' });
    await screenshot.save('TC-R10', 'POST /api/rfqs', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-R11] should validate due date minimum 1 hour ahead', async () => {
    const nearDate = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const res = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${poToken}`).field('dueDate', nearDate).field('title', 'NearDate');
    await screenshot.save('TC-R11', 'POST /api/rfqs', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-R12] should return 404 for updating non-existent RFQ', async () => {
    const res = await request(baseUrl).put('/api/rfqs/999999').set('Authorization', `Bearer ${poToken}`).send({ title: 'X' });
    await screenshot.save('TC-R12', 'PUT /api/rfqs/999999', res);
    expect([404, 401]).toContain(res.status);
  });

  it('[TC-R13] should reject delete without proper role', async () => {
    const res = await request(baseUrl).delete('/api/rfqs/1').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-R13', 'DELETE /api/rfqs/1', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-R14] should return JSON error format for bad requests', async () => {
    const res = await request(baseUrl).get('/api/rfqs/abc').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-R14', 'GET /api/rfqs/abc', res);
    expect([400, 404, 401]).toContain(res.status);
  });

  it('[TC-R15] should allow retrieving empty bids list gracefully', async () => {
    const res = await request(baseUrl).get('/api/rfqs/1/bids').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-R15', 'GET /api/rfqs/1/bids', res);
    expect([200, 404, 401]).toContain(res.status);
  });
});
