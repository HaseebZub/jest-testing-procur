module.exports = {
  testEnvironment: 'node',
  testTimeout: 30000,
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  verbose: true,
};
/**
 * Jest Configuration — ProcureSense AI Mutation Testing Assignment
 * CS-4006: Software Testing | Spring 2025
 *
 * Runs tests from the backend tests/ directory.
 * Module resolution includes the backend's node_modules so that
 * express, bcryptjs, jsonwebtoken, etc. resolve correctly at test time.
 */
'use strict';

module.exports = {
  testEnvironment: 'node',

  // Where Jest looks for test files
  roots: [
    '<rootDir>/FYP Backend/procure-backend/tests',
  ],
  testMatch: ['**/*.test.js'],

  // Resolve modules from BOTH the root node_modules AND the backend's node_modules.
  // This lets test files do `require('express')` / `require('supertest')` without
  // needing to install them again inside the backend directory.
  modulePaths: [
    '<rootDir>/node_modules',
    '<rootDir>/FYP Backend/procure-backend/node_modules',
  ],

  // Coverage: measure only the two target source files
  collectCoverageFrom: [
    'FYP Backend/procure-backend/src/middleware/auth.js',
    'FYP Backend/procure-backend/routes/authRoute.js',
  ],
  coverageDirectory: 'reports/baseline-coverage',
  coverageReporters: ['html', 'text', 'lcov'],

  // Give async tests (DB mocks, supertest) a generous timeout
  testTimeout: 15000,

  // Show individual test names in output
  verbose: true,
};
