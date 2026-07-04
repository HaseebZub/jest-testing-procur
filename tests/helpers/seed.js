const db = require('./db');

const seedAll = async () => {
  await db.connect();
  // Insert tenants
  const t1 = await db.query("INSERT INTO tenants(name,email) VALUES($1,$2) RETURNING id", ['tenant_1', 't1@example.com']);
  const t2 = await db.query("INSERT INTO tenants(name,email) VALUES($1,$2) RETURNING id", ['tenant_2', 't2@example.com']);
  const tenantId = t1.rows[0].id;
  const tenant2Id = t2.rows[0].id;

  // Roles
  const rAdmin = await db.query("INSERT INTO roles(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING id", ['admin']);
  const rVendor = await db.query("INSERT INTO roles(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING id", ['vendor']);
  const rPO = await db.query("INSERT INTO roles(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING id", ['procurement_officer']);
  const roleAdminId = rAdmin.rows[0] ? rAdmin.rows[0].id : (await db.query("SELECT id FROM roles WHERE name='admin'")).rows[0].id;
  const roleVendorId = rVendor.rows[0] ? rVendor.rows[0].id : (await db.query("SELECT id FROM roles WHERE name='vendor'")).rows[0].id;
  const rolePOId = rPO.rows[0] ? rPO.rows[0].id : (await db.query("SELECT id FROM roles WHERE name='procurement_officer'")).rows[0].id;

  // Users: one per role for tenant_1; one admin for tenant_2
  const uAdmin = await db.query("INSERT INTO users(name,email,password,role_id,tenant_id) VALUES($1,$2,$3,$4,$5) RETURNING id", ['Admin User', 'admin@test.com', 'pass', roleAdminId, tenantId]);
  const uVendor = await db.query("INSERT INTO users(name,email,password,role_id,tenant_id) VALUES($1,$2,$3,$4,$5) RETURNING id", ['Vendor User', 'vendor@test.com', 'pass', roleVendorId, tenantId]);
  const uPO = await db.query("INSERT INTO users(name,email,password,role_id,tenant_id) VALUES($1,$2,$3,$4,$5) RETURNING id", ['Officer User', 'officer@test.com', 'pass', rolePOId, tenantId]);
  const uAdmin2 = await db.query("INSERT INTO users(name,email,password,role_id,tenant_id) VALUES($1,$2,$3,$4,$5) RETURNING id", ['Admin2', 'admin2@test.com', 'pass', roleAdminId, tenant2Id]);

  // Vendors
  const v1 = await db.query("INSERT INTO vendors(name,tenant_id) VALUES($1,$2) RETURNING id", ['Vendor A', tenantId]);
  const v2 = await db.query("INSERT INTO vendors(name,tenant_id) VALUES($1,$2) RETURNING id", ['Vendor B', tenantId]);
  const v3 = await db.query("INSERT INTO vendors(name,tenant_id) VALUES($1,$2) RETURNING id", ['Vendor C', tenant2Id]);

  // RFQs: 1 active (future due date), 1 expired
  const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const rfq1 = await db.query("INSERT INTO rfqs(title,due_date,tenant_id) VALUES($1,$2,$3) RETURNING id", ['Active RFQ', futureDate, tenantId]);
  const rfq2 = await db.query("INSERT INTO rfqs(title,due_date,tenant_id) VALUES($1,$2,$3) RETURNING id", ['Expired RFQ', pastDate, tenantId]);

  // Bids: 1 pending, 1 approved, 1 rejected/withdrawn
  const bid1 = await db.query("INSERT INTO bids(rfq_id,user_id,status,amount) VALUES($1,$2,$3,$4) RETURNING id", [rfq1.rows[0].id, uVendor.rows[0].id, 'pending', 1000]);
  const bid2 = await db.query("INSERT INTO bids(rfq_id,user_id,status,amount) VALUES($1,$2,$3,$4) RETURNING id", [rfq1.rows[0].id, uVendor.rows[0].id, 'approved', 900]);
  const bid3 = await db.query("INSERT INTO bids(rfq_id,user_id,status,amount) VALUES($1,$2,$3,$4) RETURNING id", [rfq2.rows[0].id, uVendor.rows[0].id, 'rejected', 800]);

  // Contracts
  const c1 = await db.query("INSERT INTO contracts(title,status,tenant_id) VALUES($1,$2,$3) RETURNING id", ['Active Contract', 'active', tenantId]);
  const c2 = await db.query("INSERT INTO contracts(title,status,tenant_id) VALUES($1,$2,$3) RETURNING id", ['Terminated Contract', 'terminated', tenantId]);

  // Notifications
  await db.query("INSERT INTO notifications(user_id,message) VALUES($1,$2)", [uAdmin.rows[0].id, 'Welcome admin']);
  await db.query("INSERT INTO notifications(user_id,message) VALUES($1,$2)", [uAdmin.rows[0].id, 'Second message']);

  // Invoice comparisons
  const ic1 = await db.query("INSERT INTO invoice_comparisons(status,created_by) VALUES($1,$2) RETURNING id", ['approved', uPO.rows[0].id]);
  const ic2 = await db.query("INSERT INTO invoice_comparisons(status,created_by) VALUES($1,$2) RETURNING id", ['flagged', uPO.rows[0].id]);

  // Store IDs globally
  global.testIds = {
    tenantId,
    tenant2Id,
    roleAdminId,
    roleVendorId,
    rolePOId,
    adminUserId: uAdmin.rows[0].id,
    vendorUserId: uVendor.rows[0].id,
    poUserId: uPO.rows[0].id,
    admin2UserId: uAdmin2.rows[0].id,
    vendorId: v1.rows[0].id,
    vendor2Id: v2.rows[0].id,
    vendor3Id: v3.rows[0].id,
    activeRfqId: rfq1.rows[0].id,
    expiredRfqId: rfq2.rows[0].id,
    bidId: bid1.rows[0].id,
    approvedBidId: bid2.rows[0].id,
    rejectedBidId: bid3.rows[0].id,
    contractId: c1.rows[0].id,
    contract2Id: c2.rows[0].id,
    invoiceComparisonApprovedId: ic1.rows[0].id,
    invoiceComparisonFlaggedId: ic2.rows[0].id,
  };
};

const cleanAll = async () => {
  await db.connect();
  // Delete in reverse FK order
  await db.query('DELETE FROM invoice_comparisons');
  await db.query('DELETE FROM notifications');
  await db.query('DELETE FROM contracts');
  await db.query('DELETE FROM bids');
  await db.query('DELETE FROM rfqs');
  await db.query('DELETE FROM vendors');
  await db.query('DELETE FROM users');
  await db.query('DELETE FROM roles');
  await db.query('DELETE FROM tenants');
  global.testIds = {};
};

module.exports = { seedAll, cleanAll };
