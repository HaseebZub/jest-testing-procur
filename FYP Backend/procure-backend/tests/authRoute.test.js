'use strict';

/**
 * ============================================================
 * authRoute.test.js
 * CS-4006 Mutation Testing Assignment — ProcureSense AI
 *
 * TARGET FILE : routes/authRoute.js
 * ROUTES UNDER TEST:
 *   PUT  /api/auth/password  — Change password (validation logic)
 *   POST /api/auth/register  — Register user  (admin guard logic)
 *
 * STRUCTURE
 *   SECTION D  — Password-change baseline tests   (6 tests)
 *   SECTION E  — Register baseline tests           (4 tests)
 *   SECTION F  — Mutant-killing tests               (2 tests, Task 3)
 *     [K1] Kills ROR mutant on authRoute.js line 427  (< → <=)
 *     [K4] Kills LCR mutant on authRoute.js line  29  (&& → ||)
 * ============================================================
 */

process.env.JWT_SECRET = 'test-secret-key-procuresense-2025';

// ────────────────────────────────────────────────────────────
// Mocks — must be declared before any require() of the modules
// ────────────────────────────────────────────────────────────

// Database pool: replaced entirely so no real pg connection occurs
jest.mock('../src/config/db', () => ({
  query:   jest.fn(),
  connect: jest.fn(),
  on:      jest.fn(),
}));

// Auth middleware: bypassed in route tests so we can reach route logic directly.
// Injects a synthetic req.user identical to what a real verified JWT would produce.
jest.mock('../src/middleware/auth', () => ({
  auth: (req, _res, next) => {
    req.user = { id: 1, tenantId: 1, role: 'procurement_officer', email: 'user@test.com' };
    next();
  },
  authorize: () => (_req, _res, next) => next(),
}));

// Email service: fire-and-forget, must not throw in tests
jest.mock('../src/services/emailService', () => ({
  sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
}));

// Audit controller: side-effect only, no return value needed
jest.mock('../src/controllers/auditController', () => ({
  logAudit: jest.fn(),
}));

// Google auth controller: not under test — returns a stub
jest.mock('../src/controllers/googleAuthController', () => ({
  googleAuth: (_req, res) => res.status(501).json({ error: 'not implemented in tests' }),
}));

// bcryptjs: hash and compare are pure crypto; mock them for determinism
jest.mock('bcryptjs', () => ({
  hash:    jest.fn().mockResolvedValue('hashed-password-mock'),
  compare: jest.fn(),
}));

// jsonwebtoken: sign needs to return a token-like string
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mock-jwt-token-xyz'),
}));

// ────────────────────────────────────────────────────────────
// Requires (after all jest.mock() declarations)
// ────────────────────────────────────────────────────────────
const request  = require('supertest');
const express  = require('express');
const mockPool = require('../src/config/db');
const bcrypt   = require('bcryptjs');

// ── Build the Express test application ──────────────────────
const app = express();
app.use(express.json());
app.use('/api/auth', require('../routes/authRoute'));

// ── Mock DB transaction client ───────────────────────────────
// authRoute.js uses pool.connect() for atomic user+vendor creation.
const mockClient = {
  query:   jest.fn(),
  release: jest.fn(),
};

// ============================================================
// SECTION D — PUT /api/auth/password  (baseline)
// ============================================================
describe('PUT /api/auth/password — Password Change (baseline)', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockPool.connect.mockResolvedValue(mockClient);
    mockClient.query.mockResolvedValue({});
  });

  // ── D1: Missing fields ─────────────────────────────────────
  it('D1: should return 400 when both password fields are omitted', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/required/i);
  });

  // ── D2: New password too short (below minimum) ─────────────
  it('D2: should reject a new password that is 7 characters long', async () => {
    /**
     * BASELINE INTENTIONAL GAP — Mutant #1 (ROR on line 427) will survive.
     *
     * authRoute.js line 427:
     *   if (newPassword.length < 8)
     *
     * Stryker mutation: < → <=
     *
     * This test uses 'Ab@1234' (length 7):
     *   Original (<  8): 7 < 8  = true  → rejected (400) ✓
     *   Mutant   (<= 8): 7 <= 8 = true  → rejected (400) ✓  ← SAME RESULT
     *
     * Both versions reject a 7-char password. The mutant SURVIVES.
     * Section F adds the killing test with exactly 8 characters.
     */
    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'OldPass1!', newPassword: 'Ab@1234' }); // 7 chars

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/8 characters/i);
  });

  // ── D3: No special character ──────────────────────────────
  it('D3: should reject a new password that contains no special character', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'OldPass1!', newPassword: 'Password123' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/special character/i);
  });

  // ── D4: Successful change ─────────────────────────────────
  it('D4: should return 200 when all validations pass and current password is correct', async () => {
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ password: 'hashed-old' }] }) // SELECT user
      .mockResolvedValueOnce({ rows: [] });                           // UPDATE
    bcrypt.compare.mockResolvedValue(true);

    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'OldPass1!', newPassword: 'NewPassword1!' }); // 13 chars, valid

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/changed/i);
  });

  // ── D5: Wrong current password ────────────────────────────
  it('D5: should return 401 when the current password does not match the stored hash', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [{ password: 'hashed-old' }] });
    bcrypt.compare.mockResolvedValue(false);

    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'WrongPass1!', newPassword: 'NewPassword1!' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/incorrect/i);
  });

  // ── D6: User not found ────────────────────────────────────
  it('D6: should return 404 when the authenticated user ID has no database record', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [] }); // user not found

    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'OldPass1!', newPassword: 'NewPassword1!' });

    expect(res.status).toBe(404);
  });
});

// ============================================================
// SECTION E — POST /api/auth/register  (baseline)
// ============================================================
describe('POST /api/auth/register — Registration (baseline)', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockPool.connect.mockResolvedValue(mockClient);
    mockClient.query.mockResolvedValue({});
  });

  // ── E1: Missing required fields ──────────────────────────
  it('E1: should return 400 when required fields (name/email/password/role) are missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User' }); // missing email, password, role

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/required/i);
  });

  // ── E2: Vendor without company name ──────────────────────
  it('E2: should return 400 when a vendor registers without providing a company name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Vendor User',
        email: 'vendor@test.com',
        password: 'Pass123!',
        role: 'vendor',
        // companyName intentionally omitted
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/company name/i);
  });

  // ── E3: Non-super-admin tries to register as admin ───────
  it('E3: should return 403 when a non-super-admin attempts to register with role=admin', async () => {
    /**
     * BASELINE INTENTIONAL GAP — Mutant #4 (LCR on line 29) will survive.
     *
     * authRoute.js line 29:
     *   if (normalizedRole === 'admin' && normalizedEmail !== SUPER_ADMIN_EMAIL)
     *
     * Stryker mutation: && → ||
     *
     * Test input: role='admin', email='hacker@evil.com' (not the super admin)
     *
     *   Original (&&): 'admin'==='admin'=true  AND 'hacker@...'!==SUPER_ADMIN=true
     *                = true && true = true  → blocked (403) ✓
     *
     *   Mutant   (||): true OR true = true → blocked (403) ✓  ← SAME RESULT
     *
     * Both block a non-super-admin. The mutant SURVIVES because we never test
     * the super admin email path. Section F adds the killing test.
     */
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Hacker',
        email: 'hacker@evil.com',
        password: 'Pass123!',
        role: 'admin',
      });

    expect(res.status).toBe(403);
  });

  // ── E4: Duplicate email ───────────────────────────────────
  it('E4: should return 400 when the email address is already registered', async () => {
    mockPool.query
      .mockResolvedValueOnce({})                        // ALTER TABLE token_version
      .mockResolvedValueOnce({ rows: [{ id: 99 }] }); // user already exists

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name:     'Duplicate',
        email:    'existing@test.com',
        password: 'Pass123!',
        role:     'procurement_officer',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already registered/i);
  });

  // ── BASELINE GAPS (register) ────────────────────────────────
  // GAP-C (Mutant #4): No test for super admin email (admin1@gmail.com)
  //   with role='admin'. This is the only input that distinguishes && from ||.
  //   With &&: admin email + admin role → condition=false → allowed (201)
  //   With ||: admin email + admin role → true OR false → blocked (403)
});

// ============================================================
// SECTION F — Mutant-Killing Tests  (Task 3)
// ============================================================
describe('authRoute — mutant-killing tests (Task 3)', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockPool.connect.mockResolvedValue(mockClient);
    mockClient.query.mockResolvedValue({});
  });

  // ── [K1] Kill Mutant #1: ROR on authRoute.js line 427 ─────
  it('[K1] should ACCEPT a new password of exactly 8 characters (boundary value)', async () => {
    /**
     * Kills: Stryker Mutant #1 (ROR — authRoute.js line 427)
     *
     * authRoute.js line 427:
     *   ORIGINAL: if (newPassword.length < 8)
     *   MUTANT  : if (newPassword.length <= 8)
     *
     * Test input: newPassword = 'Ab@12345'  (length = 8)
     *
     *   Original (<  8): 8 < 8  = false → NOT rejected → proceeds to DB ✓
     *   Mutant   (<= 8): 8 <= 8 = true  → rejected (400) ✗
     *
     * The test asserts status 200 (successful change), which PASSES under
     * the original but FAILS under the <= mutant (which returns 400).
     *
     * Business impact: A user creating an 8-character password (the
     * documented minimum) must succeed. The <= mutation incorrectly bars
     * users from using the minimum allowed password length.
     */
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ password: 'hashed-old' }] })
      .mockResolvedValueOnce({ rows: [] });
    bcrypt.compare.mockResolvedValue(true);

    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: 'OldPass1!', newPassword: 'Ab@12345' }); // exactly 8 chars

    // Passes with original (<), fails with mutant (<=)
    expect(res.status).toBe(200);
  });

  // ── [K4] Kill Mutant #4: LCR on authRoute.js line 29 ──────
  it('[K4] should return 201 when the super admin email registers with role=admin', async () => {
    /**
     * Kills: Stryker Mutant #4 (LCR — authRoute.js line 29)
     *
     * authRoute.js line 29:
     *   ORIGINAL: if (normalizedRole === 'admin' && normalizedEmail !== SUPER_ADMIN_EMAIL)
     *   MUTANT  : if (normalizedRole === 'admin' || normalizedEmail !== SUPER_ADMIN_EMAIL)
     *
     * Test input: role = 'admin', email = 'admin1@gmail.com' (the SUPER_ADMIN_EMAIL)
     *
     *   Original (&&): role==='admin'=true  AND email!==SUPER_ADMIN=false
     *                = true && false = false → guard NOT triggered → registration proceeds (201) ✓
     *
     *   Mutant   (||): role==='admin'=true  OR  email!==SUPER_ADMIN=false
     *                = true || false = true  → guard TRIGGERED → blocked (403) ✗
     *
     * Business impact: The super admin (admin1@gmail.com) must be able to
     * create the initial admin account. The || mutation incorrectly blocks
     * even the super admin, making the system impossible to initialise.
     */
    mockPool.query
      .mockResolvedValueOnce({})                              // ALTER TABLE token_version
      .mockResolvedValueOnce({ rows: [] })                   // user does not yet exist
      .mockResolvedValueOnce({ rows: [{ id: 1 }] })         // tenant 1 exists
      .mockResolvedValueOnce({ rows: [] });                  // no existing admin in tenant

    mockClient.query
      .mockResolvedValueOnce(undefined) // BEGIN
      .mockResolvedValueOnce({          // INSERT INTO users
        rows: [{
          id: 2, tenant_id: 1, name: 'Super Admin',
          email: 'admin1@gmail.com', role: 'admin', token_version: 0,
        }],
      })
      .mockResolvedValueOnce(undefined); // COMMIT

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name:     'Super Admin',
        email:    'admin1@gmail.com', // SUPER_ADMIN_EMAIL constant in authRoute.js
        password: 'Password1!',
        role:     'admin',
        tenantId: 1,
      });

    // Passes with original (&&), fails with mutant (||)
    expect(res.status).toBe(201);
    expect(res.body.message).toMatch(/registered/i);
  });
});
