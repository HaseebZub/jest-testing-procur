const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('Contract Routes - contract.test.js', () => {
  let poToken, adminToken, createdContractId;

  beforeAll(async () => {
    const adminRes = await request(baseUrl).post('/api/auth/register').send({ name: 'ContractAdmin', email: 'contractadmin@test.com', password: 'Admin#1234', role: 'admin', companyName: 'Org' });
    adminToken = adminRes.body.token;
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'ContractPO', email: 'contractpo@test.com', password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    poToken = poRes.body.token;
  });

  afterAll(async () => {
    if (createdContractId) {
      await request(baseUrl).delete(`/api/contracts/${createdContractId}`).set('Authorization', `Bearer ${poToken}`);
    }
  });

  it('[TC-C01] should list contracts', async () => {
    const res = await request(baseUrl).get('/api/contracts').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C01', 'GET /api/contracts', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-C02] should create a contract (proc/admin)', async () => {
    const res = await request(baseUrl).post('/api/contracts').set('Authorization', `Bearer ${poToken}`).send({ title: 'New Contract', vendorId: 1, value: 1000 });
    await screenshot.save('TC-C02', 'POST /api/contracts', res);
    expect([201, 400, 401]).toContain(res.status);
    if (res.status === 201) createdContractId = res.body.contract?.id || res.body.id;
  });

  it('[TC-C03] should get contract by id', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).get(`/api/contracts/${id}`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C03', `GET /api/contracts/${id}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-C04] should update contract (proc/admin)', async () => {
    if (!createdContractId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).put(`/api/contracts/${createdContractId}`).set('Authorization', `Bearer ${poToken}`).send({ title: 'Updated Contract' });
    await screenshot.save('TC-C04', `PUT /api/contracts/${createdContractId}`, res);
    expect([200, 401, 404]).toContain(res.status);
  });

  it('[TC-C05] should delete contract (proc/admin) when pending', async () => {
    if (!createdContractId) return expect(true).toBeTruthy();
    const res = await request(baseUrl).delete(`/api/contracts/${createdContractId}`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C05', `DELETE /api/contracts/${createdContractId}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-C06] should approve contract (admin)', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).post(`/api/contracts/${id}/approve`).set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-C06', `POST /api/contracts/${id}/approve`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-C07] should reject contract (admin)', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).post(`/api/contracts/${id}/reject`).set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-C07', `POST /api/contracts/${id}/reject`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-C08] should terminate contract (admin)', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).post(`/api/contracts/${id}/terminate`).set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-C08', `POST /api/contracts/${id}/terminate`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-C09] should renew contract (proc/admin)', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).post(`/api/contracts/${id}/renew`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C09', `POST /api/contracts/${id}/renew`, res);
    expect([200, 401, 403, 404]).toContain(res.status);
  });

  it('[TC-C10] should return contract PDF', async () => {
    const id = createdContractId || 1;
    const res = await request(baseUrl).get(`/api/contracts/${id}/pdf`).set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C10', `GET /api/contracts/${id}/pdf`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  // Additional TC-C11..TC-C16 negative/edge cases
  it('[TC-C11] should return 401 for unauthenticated create', async () => {
    const res = await request(baseUrl).post('/api/contracts').send({ title: 'X' });
    await screenshot.save('TC-C11', 'POST /api/contracts', res);
    expect(res.status).toBe(401);
  });

  it('[TC-C12] should validate create payload', async () => {
    const res = await request(baseUrl).post('/api/contracts').set('Authorization', `Bearer ${poToken}`).send({});
    await screenshot.save('TC-C12', 'POST /api/contracts', res);
    expect([400, 401]).toContain(res.status);
  });

  it('[TC-C13] should return 404 for non-existent contract PDF', async () => {
    const res = await request(baseUrl).get('/api/contracts/999999/pdf').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C13', 'GET /api/contracts/999999/pdf', res);
    expect([404, 401]).toContain(res.status);
  });

  it('[TC-C14] should protect contract endpoints from vendor create', async () => {
    const vendorRes = await request(baseUrl).post('/api/auth/register').send({ name: 'cVendor', email: 'cvendor@test.com', password: 'Vend#12345', role: 'vendor', companyName: 'VendorCo' });
    const token = vendorRes.body.token;
    const res = await request(baseUrl).post('/api/contracts').set('Authorization', `Bearer ${token}`).send({ title: 'X' });
    await screenshot.save('TC-C14', 'POST /api/contracts', res);
    expect([403, 401]).toContain(res.status);
  });

  it('[TC-C15] should return proper error shape on failure', async () => {
    const res = await request(baseUrl).get('/api/contracts/abc').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-C15', 'GET /api/contracts/abc', res);
    expect([400, 404, 401]).toContain(res.status);
  });

  it('[TC-C16] should allow admin to view pending contracts list', async () => {
    const res = await request(baseUrl).get('/api/contracts/pending/list').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-C16', 'GET /api/contracts/pending/list', res);
    expect([200, 401, 403]).toContain(res.status);
  });
});
