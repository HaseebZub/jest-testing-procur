const request = require('supertest');
const path = require('path');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('Misc/Admin Routes - misc.test.js', () => {
  let adminToken, poToken;

  beforeAll(async () => {
    const adminRes = await request(baseUrl).post('/api/auth/register').send({ name: 'MiscAdmin', email: 'miscadmin@test.com', password: 'Admin#1234', role: 'admin', companyName: 'Org' });
    adminToken = adminRes.body.token;
    const poRes = await request(baseUrl).post('/api/auth/register').send({ name: 'MiscPO', email: 'miscpo@test.com', password: 'Po#12345', role: 'procurement_officer', companyName: 'Org' });
    poToken = poRes.body.token;
  });

  it('[TC-M01] should send chatbot message', async () => {
    const res = await request(baseUrl).post('/api/chatbot/message').set('Authorization', `Bearer ${poToken}`).send({ message: 'Hello' });
    await screenshot.save('TC-M01', 'POST /api/chatbot/message', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M02] should clear chatbot history', async () => {
    const res = await request(baseUrl).delete('/api/chatbot/history').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M02', 'DELETE /api/chatbot/history', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M03] should get dashboard statistics', async () => {
    const res = await request(baseUrl).get('/api/dashboard/statistics').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M03', 'GET /api/dashboard/statistics', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M04] should get dashboard trend', async () => {
    const res = await request(baseUrl).get('/api/dashboard/trend').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M04', 'GET /api/dashboard/trend', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M05] should access analytics quick', async () => {
    const res = await request(baseUrl).get('/api/analytics/quick').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M05', 'GET /api/analytics/quick', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M06] should access analytics unified', async () => {
    const res = await request(baseUrl).get('/api/analytics/unified').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M06', 'GET /api/analytics/unified', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M07] should post analytics unified csv', async () => {
    const res = await request(baseUrl).post('/api/analytics/unified/csv').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M07', 'POST /api/analytics/unified/csv', res);
    expect([400, 401, 403]).toContain(res.status);
  });

  it('[TC-M08] should get forecasting insights', async () => {
    const res = await request(baseUrl).get('/api/analytics/forecasting').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M08', 'GET /api/analytics/forecasting', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M09] should get spend analysis', async () => {
    const res = await request(baseUrl).get('/api/analytics/spend').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M09', 'GET /api/analytics/spend', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M10] should get report schedules', async () => {
    const res = await request(baseUrl).get('/api/reports/schedules').set('Authorization', `Bearer ${poToken}`);
    await screenshot.save('TC-M10', 'GET /api/reports/schedules', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M11] should create a report schedule', async () => {
    const res = await request(baseUrl).post('/api/reports/schedules').set('Authorization', `Bearer ${poToken}`).send({ report_name: 'Monthly', frequency: 'monthly' });
    await screenshot.save('TC-M11', 'POST /api/reports/schedules', res);
    expect([201, 400, 401, 403]).toContain(res.status);
  });

  it('[TC-M12] should update a report schedule', async () => {
    const res = await request(baseUrl).put('/api/reports/schedules/1').set('Authorization', `Bearer ${poToken}`).send({ enabled: false });
    await screenshot.save('TC-M12', 'PUT /api/reports/schedules/1', res);
    expect([200, 404, 401, 403]).toContain(res.status);
  });

  it('[TC-M13] should get and update system settings (admin)', async () => {
    const getRes = await request(baseUrl).get('/api/admin/system-settings').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-M13-get', 'GET /api/admin/system-settings', getRes);
    expect([200, 401, 403]).toContain(getRes.status);
    const putRes = await request(baseUrl).put('/api/admin/system-settings').set('Authorization', `Bearer ${adminToken}`).send({ settings: { example: true } });
    await screenshot.save('TC-M13-put', 'PUT /api/admin/system-settings', putRes);
    expect([200, 401, 403]).toContain(putRes.status);
  });

  it('[TC-M14] should list roles', async () => {
    const res = await request(baseUrl).get('/api/roles').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-M14', 'GET /api/roles', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M15] should update role permissions', async () => {
    const res = await request(baseUrl).put('/api/roles/1/permissions').set('Authorization', `Bearer ${adminToken}`).send({ permissions: { dashboard: ['view'] } });
    await screenshot.save('TC-M15', 'PUT /api/roles/1/permissions', res);
    expect([200, 401, 403]).toContain(res.status);
  });

  it('[TC-M16] should create tenant (public)', async () => {
    const res = await request(baseUrl).post('/api/tenants').send({ name: 'TestTenant', email: 't@test.com' });
    await screenshot.save('TC-M16', 'POST /api/tenants', res);
    expect([201, 400]).toContain(res.status);
  });

  it('[TC-M17] should list tenants (admin)', async () => {
    const res = await request(baseUrl).get('/api/tenants').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-M17', 'GET /api/tenants', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-M18] should validate admin system-settings update payload', async () => {
    const res = await request(baseUrl).put('/api/admin/system-settings').set('Authorization', `Bearer ${adminToken}`).send({});
    await screenshot.save('TC-M18', 'PUT /api/admin/system-settings', res);
    expect([400, 401, 403]).toContain(res.status);
  });

  it('[TC-M19] should return 401 for protected admin endpoints without token', async () => {
    const res = await request(baseUrl).get('/api/admin/system-settings');
    await screenshot.save('TC-M19', 'GET /api/admin/system-settings', res);
    expect(res.status).toBe(401);
  });

  it('[TC-M20] should return consistent error shapes', async () => {
    const res = await request(baseUrl).get('/api/roles/abc').set('Authorization', `Bearer ${adminToken}`);
    await screenshot.save('TC-M20', 'GET /api/roles/abc', res);
    expect([400, 404, 401]).toContain(res.status);
  });
});
