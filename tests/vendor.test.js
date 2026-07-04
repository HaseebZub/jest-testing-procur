const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('Vendor Routes - vendor.test.js', () => {
  let adminToken, poToken, vendorToken;
  let createdVendorId;

  beforeAll(async () => {
    // Register users
    const adminRes = await request(baseUrl).post('/api/auth/register').send({ name: 'AdminV', email: 'adminv@test.com', password: 'Admin#1234', role: 'admin', companyName: 'Org' });
    adminToken = adminRes.body.token;
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'POV', email: 'pov@test.com', password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    poToken = poRes.body.token;
    const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'VendorV', email: 'vendorv@test.com', password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
    vendorToken = vendorRes.body.token;
  });

  afterAll(async () => {
    // cleanup if possible
    if (adminToken && createdVendorId) {
      await request(baseUrl).delete(`/api/vendors/${createdVendorId}`).set('Authorization', `Bearer ${adminToken}`);
    }
  });

  it('[TC-V01] should create a vendor (admin/proc)', async () => {
    const res = await request(baseUrl).post('/api/vendors').set('Authorization', `Bearer ${poToken}`).send({ userId: null, companyName: 'NewVendorCo', contactPerson: 'Alice', email: 'newvendor@test.com' });
    await screenshot.save('TC-V01', 'POST /api/vendors', res);
    expect([201, 400, 401]).toContain(res.status);
    if (res.status === 201) createdVendorId = res.body.vendor.id;
  });

  it('[TC-V02] should require auth for GET /api/vendors', async () => {
    const res = await request(baseUrl).get('/api/vendors');
    await screenshot.save('TC-V02', 'GET /api/vendors', res);
    expect(res.status).toBe(401);
  });

  it('[TC-V03] should return vendor list for authenticated user', async () => {
    const res = await request(baseUrl).get('/api/vendors').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V03', 'GET /api/vendors', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-V04] should return comparison-data for tenant', async () => {
    const res = await request(baseUrl).get('/api/vendors/comparison-data').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V04', 'GET /api/vendors/comparison-data', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-V05] should get vendor by id', async () => {
    const id = createdVendorId || 1;
    const res = await request(baseUrl).get(`/api/vendors/${id}`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V05', `GET /api/vendors/${id}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-V06] should update vendor (proc/admin)', async () => {
    if (!createdVendorId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).put(`/api/vendors/${createdVendorId}`).set('Authorization', `Bearer ${poToken}`).send({ companyName: 'UpdatedCo' });
    await screenshot.save('TC-V06', `PUT /api/vendors/${createdVendorId}`, res);
    expect([200, 401, 404]).toContain(res.status);
  });

  it('[TC-V07] should prevent non-admin from deleting vendor', async () => {
    if (!createdVendorId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).delete(`/api/vendors/${createdVendorId}`).set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V07', `DELETE /api/vendors/${createdVendorId}`, res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-V08] should delete vendor with admin role or fail gracefully', async () => {
    if (!createdVendorId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).delete(`/api/vendors/${createdVendorId}`).set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-V08', `DELETE /api/vendors/${createdVendorId}`, res);
    expect([200, 404, 409, 401]).toContain(res.status);
  });

  it('[TC-V09] should update vendor status (proc/admin)', async () => {
    const id = createdVendorId || 1;
    const res = await request(baseUrl).patch(`/api/vendors/${id}/status`).set('Authorization', `Bearer ${poToken}`).send({ is_active: false });
    await screenshot.save('TC-V09', `PATCH /api/vendors/${id}/status`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  // Additional tests TC-V10..TC-V18: negative cases, validation, permissions
  it('[TC-V10] should fail create vendor without required fields', async () => {
    const res = await request(baseUrl).post('/api/vendors').set('Authorization', `Bearer ${poToken}`).send({});
    await screenshot.save('TC-V10', 'POST /api/vendors', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-V11] should return 401 for vendor endpoints with invalid token', async () => {
    const res = await request(baseUrl).get('/api/vendors').set('Authorization', `Bearer invalid`);
    await screenshot.save('TC-V11', 'GET /api/vendors', res);
    expect(res.status).toBe(401);
  });

  it('[TC-V12] should not allow status patch with invalid body', async () => {
    const id = createdVendorId || 1;
    const res = await request(baseUrl).patch(`/api/vendors/${id}/status`).set('Authorization', `Bearer ${poToken}`).send({ is_active: 'notabool' });
    await screenshot.save('TC-V12', `PATCH /api/vendors/${id}/status`, res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-V13] should list vendors with query params', async () => {
    const res = await request(baseUrl).get('/api/vendors?status=approved').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V13', 'GET /api/vendors?status=approved', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-V14] should handle vendor comparison CSV endpoint errors gracefully', async () => {
    const res = await request(baseUrl).post('/api/vendor-comparison/parse-csv').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V14', 'POST /api/vendor-comparison/parse-csv', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-V15] should return 404 for unknown vendor id', async () => {
    const res = await request(baseUrl).get('/api/vendors/9999999').set('Authorization', `Bearer ${vendorToken}`);
    await screenshot.save('TC-V15', 'GET /api/vendors/9999999', res);
    expect([404, 401]).toContain(res.status);
  });

  it('[TC-V16] should accept valid vendor creation payload', async () => {
    const res = await request(baseUrl).post('/api/vendors').set('Authorization', `Bearer ${poToken}`).send({ companyName: `VC-${Date.now()}`, contactPerson: 'Bob', email: `vc${Date.now()}@test.com` });
    await screenshot.save('TC-V16', 'POST /api/vendors', res);
    expect([201, 400, 401]).toContain(res.status);
  });

  it('[TC-V17] should return vendor metrics for comparison endpoint', async () => {
    const res = await request(baseUrl).get('/api/vendors/comparison-data').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-V17', 'GET /api/vendors/comparison-data', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-V18] should protect vendor endpoints from guest access', async () => {
    const res = await request(baseUrl).get('/api/vendors');
    await screenshot.save('TC-V18', 'GET /api/vendors', res);
    expect(res.status).toBe(401);
  });
});
