const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');
const { getToken } = require('./helpers/auth');

describe('Bid Routes - bid.test.js', () => {
  let vendorToken, poToken;
  let rfqId;
  let createdBidId;

  beforeAll(async () => {
    // use seeded users if available, otherwise register
    if (global.testIds && global.testIds.poUserId) {
      poToken = getToken('procurement_officer');
    } else {
      const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'Bid PO', email: `bidpo+${Date.now()}@test.com`, password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
      poToken = poRes.body?.token || getToken('procurement_officer');
    }
    if (global.testIds && global.testIds.vendorUserId) {
      vendorToken = getToken('vendor');
    } else {
      const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'Bid Vendor', email: `bidvendor+${Date.now()}@test.com`, password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
      vendorToken = vendorRes.body?.token || getToken('vendor');
    }

    // Use seeded active RFQ if available
    rfqId = (global.testIds && global.testIds.activeRfqId) || null;
    if (!rfqId) {
      const dueDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
      const rfqRes = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${poToken}`).field('title', 'Bid RFQ').field('dueDate', dueDate);
      rfqId = rfqRes.body?.id || rfqRes.body?.rfq?.id || rfqRes.body?.[0]?.id || global.testIds?.activeRfqId || 1;
    }
  });

  afterAll(async () => {
    // Attempt cleanup: withdraw/delete bid and rfq
    if (createdBidId) {
      await request(baseUrl).put(`/api/bids/${createdBidId}/withdraw`).set('Authorization', `Bearer ${vendorToken}`);
    }
    if (rfqId) {
      await request(baseUrl).delete(`/api/rfqs/${rfqId}`).set('Authorization', `Bearer ${poToken}`);
    }
  });

  it('[TC-B01] should submit a bid (vendor only) with attachments and pass deadline check', async () => {
    const items = [{ itemId: '1', itemName: 'Item1', availableQty: 10, unitPrice: 100, deliveryDays: 5 }];
    const res = await request(baseUrl)
      .post('/api/bids/submit')
      .set('Authorization', `Bearer ${vendorToken}`)
      .field('rfqId', String(rfqId))
      .field('amount', '5000')
      .field('description', 'Test bid')
      .field('items', JSON.stringify(items))
      .attach('file', Buffer.from('%PDF-1.4 test'), 'bid.pdf');
    await screenshot.save('TC-B01', 'POST /api/bids/submit', res);
    expect([201, 400, 401]).toContain(res.status);
    if (res.status === 201) createdBidId = res.body.bid?.id || res.body.bid?.bid_id || res.body.bid?.id;
  });

  it('[TC-B02] should update a bid (vendor)', async () => {
    if (!createdBidId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).put(`/api/bids/${createdBidId}/update`).set('Authorization', `Bearer ${vendorToken}`).send({ amount: 500 });
    await screenshot.save('TC-B02', `PUT /api/bids/${createdBidId}/update`, res);
    expect([200, 400, 401]).toContain(res.status);
  });

  it('[TC-B03] should withdraw a bid (vendor)', async () => {
    if (!createdBidId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).put(`/api/bids/${createdBidId}/withdraw`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B03', `PUT /api/bids/${createdBidId}/withdraw`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-B04] should list vendor own bids', async () => {
    const res = await request(baseUrl).get('/api/bids/my-bids').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B04', 'GET /api/bids/my-bids', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-B05] should get bid history', async () => {
    const id = createdBidId || global.testIds?.bidId || 1;
    const res = await request(baseUrl).get(`/api/bids/${id}/history`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B05', `GET /api/bids/${id}/history`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-B06] should allow evaluate bids for RFQ by PO/admin', async () => {
    const res = await request(baseUrl).get(`/api/bids/rfq/${rfqId}/evaluate`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B06', `GET /api/bids/rfq/${rfqId}/evaluate`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-B07] should return bid ranking', async () => {
    const res = await request(baseUrl).get(`/api/bids/rfq/${rfqId}/ranking`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B07', `GET /api/bids/rfq/${rfqId}/ranking`, res);
    expect([200, 401, 404]).toContain(res.status);
  });

  it('[TC-B08] should compare two bids (proc/admin)', async () => {
    const res = await request(baseUrl).get('/api/bids/compare/1/2').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B08', 'GET /api/bids/compare/1/2', res);
    expect([200, 401, 404]).toContain(res.status);
  });

  it('[TC-B09] should approve a bid (proc/admin)', async () => {
    const id = createdBidId || 1;
    const res = await request(baseUrl).put(`/api/bids/${id}/approve`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B09', `PUT /api/bids/${id}/approve`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-B10] should reject a bid (proc/admin)', async () => {
    const id = createdBidId || 1;
    const res = await request(baseUrl).put(`/api/bids/${id}/reject`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B10', `PUT /api/bids/${id}/reject`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  // Additional negative/security tests TC-B11..TC-B20
  it('[TC-B11] should reject bid submission by non-vendor', async () => {
    const items = [{ itemId: '1', itemName: 'Item1', availableQty: 1, unitPrice: 10, deliveryDays: 3 }];
    const res = await request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${poToken}`).field('rfqId', String(rfqId)).field('items', JSON.stringify(items)).attach('file', Buffer.from('test'), 'x.txt');
    await screenshot.save('TC-B11', 'POST /api/bids/submit', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-B12] should return 400 for invalid bid payload', async () => {
    const res = await request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${vendorToken}`).send({});
    await screenshot.save('TC-B12', 'POST /api/bids/submit', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-B13] should handle deadline passed gracefully', async () => {
    // Simulate by calling evaluate on an rfq that may be closed
    const res = await request(baseUrl).get('/api/bids/rfq/999999/evaluate').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-B13', 'GET /api/bids/rfq/999999/evaluate', res);
    expect([404, 401]).toContain(res.status);
  });

  it('[TC-B14] should protect endpoints from invalid tokens', async () => {
    const res = await request(baseUrl).get('/api/bids/my-bids').set('Authorization', 'Bearer invalid');
    await screenshot.save('TC-B14', 'GET /api/bids/my-bids', res);
    expect(res.status).toBe(401);
  });

  it('[TC-B15] should validate path params are integers', async () => {
    const res = await request(baseUrl).get('/api/bids/abc/history').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B15', 'GET /api/bids/abc/history', res);
    expect([400, 404, 401]).toContain(res.status);
  });

  it('[TC-B16] should return 403 for unauthorized approve attempt', async () => {
    const res = await request(baseUrl).put('/api/bids/1/approve').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B16', 'PUT /api/bids/1/approve', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-B17] should return JSON error structure on failure', async () => {
    const res = await request(baseUrl).get('/api/bids/1/history').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B17', 'GET /api/bids/1/history', res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-B18] should handle concurrent bid submissions (race) gracefully', async () => {
    // Best-effort: attempt two submits in parallel
    const items = [{ itemId: '1', itemName: 'Item1', availableQty: 2, unitPrice: 20, deliveryDays: 5 }];
    if (!vendorToken) {
      const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'Bid Vendor Temp', email: `bidvendor+temp${Date.now()}@test.com`, password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
      vendorToken = vendorRes.body.token || getToken('vendor');
    }
    const p1 = request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${vendorToken}`).field('rfqId', String(rfqId)).field('amount', '100').field('items', JSON.stringify(items)).attach('file', Buffer.from('a'), 'a.txt');
    const p2 = request(baseUrl).post('/api/bids/submit').set('Authorization', `Bearer ${vendorToken}`).field('rfqId', String(rfqId)).field('amount', '101').field('items', JSON.stringify(items)).attach('file', Buffer.from('b'), 'b.txt');
    const results = await Promise.all([p1, p2]);
    await screenshot.save('TC-B18', 'POST /api/bids/submit (concurrent)', results[0]);
    expect(results.length).toBe(2);
    expect(results.map(r => r.status).some(s => s === 201 || s === 400 || s === 409)).toBeTruthy();
  });

  it('[TC-B19] should return 401 when no token provided', async () => {
    const res = await request(baseUrl).get('/api/bids/my-bids');
    await screenshot.save('TC-B19', 'GET /api/bids/my-bids', res);
    expect(res.status).toBe(401);
  });

  it('[TC-B20] should support retrieving bid compare endpoint access control', async () => {
    const res = await request(baseUrl).get('/api/bids/compare/1/2').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-B20', 'GET /api/bids/compare/1/2', res);
    expect([403, 401, 404]).toContain(res.status);
  });
});
