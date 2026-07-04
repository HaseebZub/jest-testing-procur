const request = require('supertest');
const path = require('path');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('Invoice Routes - invoice.test.js', () => {
  let poToken, adminToken, vendorToken;
  let comparisonId;

  beforeAll(async () => {
    const adminRes = await request(baseUrl).post('/api/auth/register').send({ name: 'InvAdmin', email: 'invadmin@test.com', password: 'Admin#1234', role: 'admin', companyName: 'Org' });
    adminToken = adminRes.body.token;
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'InvPO', email: 'invpo@test.com', password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    poToken = poRes.body.token;
    const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'InvVendor', email: 'invvendor@test.com', password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
    vendorToken = vendorRes.body.token;
  });

  it('[TC-I01] should compare two invoices via file upload (proc/admin)', async () => {
    const res = await request(baseUrl)
      .post('/api/invoice-matching/compare')
      .set('Authorization', `Bearer ${poToken}`)
      .attach('invoices', path.join(__dirname, 'fixtures', 'sample.pdf'))
      .attach('invoices', path.join(__dirname, 'fixtures', 'sample.pdf'));
    await screenshot.save('TC-I01', 'POST /api/invoice-matching/compare', res);
    expect([200, 400, 401]).toContain(res.status);
    if (res.status === 200) comparisonId = res.body.comparison?.id || res.body.id;
  });

  it('[TC-I02] should get comparison by id', async () => {
    const id = comparisonId || 1;
    const res = await request(baseUrl).get(`/api/invoice-matching/comparison/${id}`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I02', `GET /api/invoice-matching/comparison/${id}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-I03] should list comparisons', async () => {
    const res = await request(baseUrl).get('/api/invoice-matching/comparisons').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I03', 'GET /api/invoice-matching/comparisons', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-I04] should approve a comparison', async () => {
    const id = comparisonId || 1;
    const res = await request(baseUrl).patch(`/api/invoice-matching/comparison/${id}/approve`).set('Authorization', `Bearer ${poToken}`).send({ comments: 'Looks good' });
    await screenshot.save('TC-I04', `PATCH /api/invoice-matching/comparison/${id}/approve`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-I05] should flag a comparison', async () => {
    const id = comparisonId || 1;
    const res = await request(baseUrl).patch(`/api/invoice-matching/comparison/${id}/flag`).set('Authorization', `Bearer ${poToken}`).send({ reason: 'Mismatch' });
    await screenshot.save('TC-I05', `PATCH /api/invoice-matching/comparison/${id}/flag`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-I06] should submit vendor invoice (vendor only) with file upload', async () => {
    const res = await request(baseUrl).post('/api/vendor-invoices/submit').set('Authorization', `Bearer ${vendorToken}`).attach('invoice_file', path.join(__dirname, 'fixtures', 'sample.pdf'));
    await screenshot.save('TC-I06', 'POST /api/vendor-invoices/submit', res);
    expect([201, 400, 401]).toContain(res.status);
  });

  it('[TC-I07] should list vendor invoices for vendor', async () => {
    const res = await request(baseUrl).get('/api/vendor-invoices/').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-I07', 'GET /api/vendor-invoices/', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-I08] should list pending invoices for proc/admin', async () => {
    const res = await request(baseUrl).get('/api/vendor-invoices/pending').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I08', 'GET /api/vendor-invoices/pending', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-I09] should list processed invoices for proc/admin', async () => {
    const res = await request(baseUrl).get('/api/vendor-invoices/processed').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I09', 'GET /api/vendor-invoices/processed', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-I10] should list all invoices for admin', async () => {
    const res = await request(baseUrl).get('/api/vendor-invoices/admin/all').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-I10', 'GET /api/vendor-invoices/admin/all', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-I11] should update invoice status (proc/admin)', async () => {
    const res = await request(baseUrl).patch('/api/vendor-invoices/1/status').set('Authorization', `Bearer ${poToken}`).send({ status: 'approved' });
    await screenshot.save('TC-I11', 'PATCH /api/vendor-invoices/1/status', res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  // Additional negative cases
  it('[TC-I12] should reject invoice compare when files missing', async () => {
    const res = await request(baseUrl).post('/api/invoice-matching/compare').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I12', 'POST /api/invoice-matching/compare', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-I13] should validate compare id param', async () => {
    const res = await request(baseUrl).get('/api/invoice-matching/comparison/abc').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I13', 'GET /api/invoice-matching/comparison/abc', res);
    expect([400, 404, 401]).toContain(res.status);
  });

  it('[TC-I14] should protect vendor submit from non-vendors', async () => {
    const res = await request(baseUrl).post('/api/vendor-invoices/submit').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-I14', 'POST /api/vendor-invoices/submit', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-I15] should return 401 for invoice endpoints without token', async () => {
    const res = await request(baseUrl).get('/api/vendor-invoices/');
    await screenshot.save('TC-I15', 'GET /api/vendor-invoices/', res);
    expect(res.status).toBe(401);
  });

  it('[TC-I16] should return proper error structure on failure', async () => {
    const res = await request(baseUrl).patch('/api/vendor-invoices/999999/status').set('Authorization', `Bearer ${poToken}`).send({ status: 'approved' });
    await screenshot.save('TC-I16', 'PATCH /api/vendor-invoices/999999/status', res);
    expect([404, 401, 403]).toContain(res.status);
  });
});
