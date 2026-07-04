const express = require('express');
const router = express.Router();
const { auth } = require('../src/middleware/auth');
const { getAuditLogs } = require('../src/controllers/auditController');

// GET /api/audit-logs — admin only, paginated + filtered
router.get('/', auth, getAuditLogs);

module.exports = router;
