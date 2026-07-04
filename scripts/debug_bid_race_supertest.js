const request = require('supertest');
const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:5000';

async function register(email, role) {
  const res = await request(baseUrl).post('/api/auth/register').send({ name: role, email, password: 'Vend#12345', role, companyName: 'V' });
  return res;
}

async function createRfq(poToken) {
  const dueDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const res = await request(baseUrl).post('/api/rfqs').set('Authorization', `Bearer ${poToken}`).field('title', 'Race RFQ').field('dueDate', dueDate);
  return res;
}

async function submitBid(token, rfqId, amount) {
  const items = [{ itemId: '1', itemName: 'X', availableQty: 1, unitPrice: 10, deliveryDays: 3 }];
  const res = await request(baseUrl)
    .post('/api/bids/submit')
    .set('Authorization', `Bearer ${token}`)
    .field('rfqId', String(rfqId))
    .field('amount', String(amount))
    .field('items', JSON.stringify(items))
    .attach('file', Buffer.from('a'), 'a.txt');
  return res;
}

(async () => {
  try {
    const poRes = await register(`racepo${Date.now()}@test.com`, 'procurement_officer');
    console.log('po register:', poRes.status);
    const vendorRes = await register(`racev${Date.now()}@test.com`, 'vendor');
    console.log('vendor register:', vendorRes.status);
    const poToken = poRes.body.token;
    const vendorToken = vendorRes.body.token;
    const rfqRes = await createRfq(poToken);
    console.log('create rfq:', rfqRes.status, rfqRes.body.id || rfqRes.body.rfq?.id);
    const rfqId = rfqRes.body.id || rfqRes.body.rfq?.id || 1;
    const p1 = submitBid(vendorToken, rfqId, 100);
    const p2 = submitBid(vendorToken, rfqId, 101);
    const results = await Promise.all([p1, p2]);
    console.log('results statuses:', results.map(r => r.status));
    console.log('results bodies:', results.map(r => r.body));
  } catch (err) {
    console.error(err);
  }
})();