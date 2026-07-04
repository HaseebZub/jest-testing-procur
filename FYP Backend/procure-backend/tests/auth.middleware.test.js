'use strict';

/**
 * ============================================================
 * auth.middleware.test.js
 * CS-4006 Mutation Testing Assignment — ProcureSense AI
 *
 * TARGET FILE : src/middleware/auth.js
 * FUNCTIONS   : auth()     — JWT verification middleware
 *               authorize() — Role-based access control
 *
 * STRUCTURE
 *   SECTION A  — authorize() baseline tests  (4 tests)
 *   SECTION B  — auth() baseline tests       (7 tests)
 *   SECTION C  — Mutant-killing tests         (2 tests, Task 3)
 *     [K2] Kills LCR mutant on auth.js line 103  (|| → &&)
 *     [K3] Kills LCR mutant on auth.js line 46   (|| → &&)
 * ============================================================
 */

// ── Environment ────────────────────────────────────────────
process.env.JWT_SECRET = 'test-secret-key-procuresense-2025';

// ── Mock the database pool BEFORE requiring auth ───────────
// Factory mock: the entire db module is replaced with our mock object.
// This prevents pg.Pool from attempting a real DB connection during tests.
jest.mock('../src/config/db', () => ({
  query:   jest.fn(),
  connect: jest.fn(),
  on:      jest.fn(),
}));

// ── Imports ────────────────────────────────────────────────
const jwt      = require('jsonwebtoken');
const { auth, authorize } = require('../src/middleware/auth');
const mockPool = require('../src/config/db');

// ────────────────────────────────────────────────────────────
// Shared helpers
// ────────────────────────────────────────────────────────────

/** Create a minimal Express-style mock response object. */
const mockRes = () => {
  const res = {};
  res.status    = jest.fn().mockReturnValue(res);
  res.json      = jest.fn().mockReturnValue(res);
  res.setHeader = jest.fn();
  return res;
};

/** Sign a JWT with the test secret. */
const makeToken = (payload, expiresIn = '1h') =>
  jwt.sign(payload, 'test-secret-key-procuresense-2025', { expiresIn });

/** Canonical active-user DB row returned by the user-lookup query. */
const activeAdminUser = {
  id:            1,
  tenant_id:     1,
  role:          'admin',
  email:         'admin@test.com',
  token_version: 0,
  is_active:     true,
  is_deleted:    false,
};

/**
 * Configure pool.query with a smart SQL-routing implementation.
 * This avoids the schema-init singleton ordering problem: ALTER TABLE
 * queries (run by ensureAuthSchema on first call) are silently resolved,
 * and actual business queries are routed to the provided return values.
 *
 * @param {object|null} userRow    - Row to return for SELECT FROM users
 * @param {object|null} vendorRow  - Row to return for SELECT FROM vendors
 */
function setupPoolMock(userRow = null, vendorRow = null) {
  mockPool.query.mockImplementation(async (sql) => {
    if (typeof sql === 'string' && sql.toUpperCase().includes('ALTER TABLE')) {
      return {}; // schema init — return value is irrelevant
    }
    if (typeof sql === 'string' && sql.includes('SELECT id, tenant_id')) {
      return userRow ? { rows: [userRow] } : { rows: [] };
    }
    if (typeof sql === 'string' && sql.includes('FROM vendors')) {
      return vendorRow ? { rows: [vendorRow] } : { rows: [] };
    }
    return { rows: [] };
  });
}

// ============================================================
// SECTION A — authorize() middleware
// ============================================================
describe('authorize() middleware', () => {

  it('A1: should call next() when the user holds the required role', () => {
    const req  = { user: { role: 'admin', email: 'admin@test.com' } };
    const res  = mockRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('A2: should return 403 when the user has an insufficient role', () => {
    const req  = { user: { role: 'vendor', email: 'vendor@test.com' } };
    const res  = mockRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'INSUFFICIENT_PERMISSIONS' })
    );
  });

  it('A3: should allow access when role matches one of several permitted roles', () => {
    const req  = { user: { role: 'procurement_officer', email: 'officer@test.com' } };
    const res  = mockRes();
    const next = jest.fn();

    authorize('admin', 'procurement_officer')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it('A4: should return 401 when req.user is absent from the request', () => {
    const req  = {}; // no .user property
    const res  = mockRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'NOT_AUTHENTICATED' })
    );
  });

  // ── BASELINE GAPS (authorize) ──────────────────────────────
  // No test for role === null / undefined / numeric values.
  // Stryker may generate BCR mutants (condition → true / false) that
  // survive here, but the main mutation targets are in auth().
});

// ============================================================
// SECTION B — auth() middleware  (baseline — intentional gaps)
// ============================================================
describe('auth() middleware — baseline', () => {

  beforeEach(() => {
    jest.resetAllMocks();
    setupPoolMock(); // default: no user found
  });

  // ── B1: Missing token ──────────────────────────────────────
  it('B1: should return 401 when Authorization header is missing entirely', async () => {
    const req  = { header: jest.fn().mockReturnValue('') };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // ── B2: Empty Bearer value ─────────────────────────────────
  it('B2: should return 401 when the Authorization header contains only "Bearer "', async () => {
    const req  = { header: jest.fn().mockReturnValue('Bearer   ') };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // ── B3: Malformed token (2 parts) ─────────────────────────
  it('B3: should return 401 for a token that has only 2 dot-separated parts', async () => {
    const req  = { header: jest.fn().mockReturnValue('Bearer bad.token') };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // ── B4: Valid token + active user ──────────────────────────
  it('B4: should call next() and populate req.user for a valid token from an active user', async () => {
    setupPoolMock(activeAdminUser);

    const token = makeToken({
      id: 1, tenantId: 1, role: 'admin',
      email: 'admin@test.com', tokenVersion: 0,
    });
    const req  = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toMatchObject({ id: 1, role: 'admin', tenantId: 1 });
  });

  // ── B5: User not found in DB ───────────────────────────────
  it('B5: should return 401 when the JWT user ID does not exist in the database', async () => {
    // setupPoolMock() default returns no rows — user not found
    const token = makeToken({
      id: 999, tenantId: 1, role: 'admin',
      email: 'ghost@test.com', tokenVersion: 0,
    });
    const req  = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // ── B6: Token version mismatch ─────────────────────────────
  it('B6: should return 401 when the token version does not match the DB record', async () => {
    setupPoolMock({ ...activeAdminUser, token_version: 5 }); // DB has version 5

    const token = makeToken({ // token carries version 0
      id: 1, tenantId: 1, role: 'admin',
      email: 'admin@test.com', tokenVersion: 0,
    });
    const req  = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // ── B7: Account deactivated (BOTH flags bad) ───────────────
  it('B7: should return 403 when is_active=false AND is_deleted=true', async () => {
    /**
     * BASELINE INTENTIONAL GAP — Mutant #2 (LCR on line 103) will survive.
     *
     * auth.js line 103:
     *   if (dbUser.is_active === false || dbUser.is_deleted === true)
     *
     * Stryker mutation: || → &&
     *
     * This test sets BOTH flags to their bad values simultaneously.
     *   Original (||): true || true = true  → 403  ✓
     *   Mutant   (&&): true && true = true  → 403  ✓  ← SAME RESULT
     *
     * Because both flags are bad, the OR and AND produce the same outcome.
     * The mutant SURVIVES this test. Section C adds the killing test.
     */
    setupPoolMock({ ...activeAdminUser, is_active: false, is_deleted: true });

    const token = makeToken({
      id: 1, tenantId: 1, role: 'admin',
      email: 'admin@test.com', tokenVersion: 0,
    });
    const req  = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  // ── BASELINE GAPS (auth) ────────────────────────────────────
  // GAP-A (Mutant #3): No test for token === literal string 'null'.
  //   Line 46: !token || token === 'null' || token === 'undefined'
  //   || → && mutation: 'null' passes through, different error code
  //
  // GAP-B (Mutant #2): No test for is_active=false with is_deleted=false.
  //   Only ONE flag bad is enough for original || but not for && mutant.
});

// ============================================================
// SECTION C — Mutant-Killing Tests  (Task 3)
// ============================================================
describe('auth() middleware — mutant-killing tests (Task 3)', () => {

  beforeEach(() => {
    jest.resetAllMocks();
    setupPoolMock();
  });

  // ── [K2] Kill Mutant #2: LCR on auth.js line 103 ──────────
  it('[K2] should return 403 when ONLY is_active is false (is_deleted still false)', async () => {
    /**
     * Kills: Stryker Mutant #2 (LCR — auth.js line 103)
     *
     * auth.js line 103:
     *   ORIGINAL: if (dbUser.is_active === false || dbUser.is_deleted === true)
     *   MUTANT  : if (dbUser.is_active === false && dbUser.is_deleted === true)
     *
     * Test input: is_active = false, is_deleted = false
     *
     *   Original (||): (false===false) || (false===true)
     *                = true  || false = true  → account REJECTED (403) ✓
     *   Mutant   (&&): (false===false) && (false===true)
     *                = true  && false = false → account ALLOWED  (200) ✗
     *
     * Business impact: A deactivated user (is_active=false) must always
     * be denied access, regardless of the is_deleted flag. The && mutant
     * would silently allow a deactivated-but-not-deleted user back in,
     * breaking the account suspension feature.
     */
    setupPoolMock({ ...activeAdminUser, is_active: false, is_deleted: false });

    const token = makeToken({
      id: 1, tenantId: 1, role: 'admin',
      email: 'admin@test.com', tokenVersion: 0,
    });
    const req  = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    // Passes under original (||), fails under mutant (&&)
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  // ── [K3] Kill Mutant #3: LCR on auth.js line 46 ───────────
  it('[K3] should return 401 with code NO_TOKEN when token is the literal string "null"', async () => {
    /**
     * Kills: Stryker Mutant #3 (LCR — auth.js line 46)
     *
     * auth.js line 46:
     *   ORIGINAL: if (!token || token === 'null' || token === 'undefined')
     *   MUTANT  : if (!token && token === 'null' && token === 'undefined')
     *
     * Test input: token = 'null' (literal string, not JS null)
     *
     *   Original (||): !('null')=false || 'null'==='null'=true → condition TRUE
     *                  → return 401 { code: 'NO_TOKEN' } ✓
     *
     *   Mutant   (&&): false && true && false → condition FALSE
     *                  → falls through to format check:
     *                    'null'.split('.').length = 1 !== 3 → true
     *                  → return 401 { code: 'INVALID_TOKEN_FORMAT' } ✗
     *
     * Killing assertion: verifies the specific JSON error code, not just 401.
     * Both paths return 401, but with DIFFERENT codes. Checking the code
     * discriminates between the original and the mutant.
     *
     * Business impact: A client accidentally sending the literal string
     * "null" as a token (e.g., serialized null from a frontend bug) must
     * receive a 'NO_TOKEN' response so that the client knows to prompt
     * the user to log in, not to retry with a different token format.
     */
    const req  = { header: jest.fn().mockReturnValue('Bearer null') };
    const res  = mockRes();
    const next = jest.fn();

    await auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    // This assertion distinguishes original ('NO_TOKEN') from mutant ('INVALID_TOKEN_FORMAT')
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'NO_TOKEN' })
    );
    expect(next).not.toHaveBeenCalled();
  });
});
