/**
 * Stryker Mutation Testing Configuration — ProcureSense AI
 * CS-4006: Software Testing | Spring 2025
 *
 * Tool: Stryker + Jest (JavaScript stack)
 * Target: Authentication middleware + route handlers
 *
 * Run Task 2 (baseline):   npx stryker run
 * Run Task 4 (final):      npx stryker run  (after adding killing tests)
 */

export default {
  // ── Test runner ────────────────────────────────────────────
  testRunner: 'jest',
  coverageAnalysis: 'perTest',

  // ── Files to mutate (TARGET MODULE) ────────────────────────
  mutate: [
    'FYP Backend/procure-backend/src/middleware/auth.js',
    'FYP Backend/procure-backend/routes/authRoute.js',
  ],

  // ── Reporters ───────────────────────────────────────────────
  reporters: ['html', 'json', 'clear-text', 'progress'],

  // ── HTML report output directory ────────────────────────────
  htmlReporter: {
    baseDir: 'reports/mutation-final',
  },

  // ── JSON report (machine-readable, for verification) ────────
  jsonReporter: {
    fileName: 'reports/mutation-final/stryker-report.json',
  },

  // ── Timeouts ─────────────────────────────────────────────────
  timeoutMS: 10000,
  timeoutFactor: 2.0,

  // ── Concurrency ──────────────────────────────────────────────
  concurrency: 2,

  // ── Minimum mutation score threshold (informational only) ───
  thresholds: {
    high: 80,
    low: 50,
    break: null,
  },
};
