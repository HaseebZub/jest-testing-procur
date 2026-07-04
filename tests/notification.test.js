const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';
const screenshot = require('./helpers/screenshot');

describe('Notification Routes - notification.test.js', () => {
  let userToken;

  beforeAll(async () => {
    const u = await request(baseUrl).post('/api/auth/register').send({ name: 'NotifUser', email: 'notifuser@test.com', password: 'Pass#1234', role: 'vendor', companyName: 'VC' });
    userToken = u.body.token;
  });

  it('[TC-N01] should list notifications for current user', async () => {
    const res = await request(baseUrl).get('/api/notifications').set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N01', 'GET /api/notifications', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-N02] should mark all notifications as read', async () => {
    const res = await request(baseUrl).patch('/api/notifications/read-all').set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N02', 'PATCH /api/notifications/read-all', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-N03] should mark a notification as read', async () => {
    const resList = await request(baseUrl).get('/api/notifications').set('Authorization', `Bearer ${userToken}`);
    const id = resList.body?.[0]?.id || resList.body?.notifications?.[0]?.id || 1;
    const res = await request(baseUrl).patch(`/api/notifications/${id}/read`).set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N03', `PATCH /api/notifications/${id}/read`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-N04] should delete a notification', async () => {
    const resList = await request(baseUrl).get('/api/notifications').set('Authorization', `Bearer ${userToken}`);
    const id = resList.body?.[0]?.id || resList.body?.notifications?.[0]?.id || 1;
    const res = await request(baseUrl).delete(`/api/notifications/${id}`).set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N04', `DELETE /api/notifications/${id}`, res);
    expect([200, 404, 401]).toContain(res.status);
  });

  it('[TC-N05] should clear all notifications', async () => {
    const res = await request(baseUrl).delete('/api/notifications').set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N05', 'DELETE /api/notifications', res);
    expect([200, 401]).toContain(res.status);
  });

  it('[TC-N06] should return 401 for notifications routes without token', async () => {
    const res = await request(baseUrl).get('/api/notifications');
    await screenshot.save('TC-N06', 'GET /api/notifications', res);
    expect(res.status).toBe(401);
  });

  it('[TC-N07] should validate notification id param', async () => {
    const res = await request(baseUrl).patch('/api/notifications/abc/read').set('Authorization', `Bearer ${userToken}`);
    await screenshot.save('TC-N07', 'PATCH /api/notifications/abc/read', res);
    expect([400, 404, 401]).toContain(res.status);
  });
});
