const jwt = require('jsonwebtoken');

const getToken = (role, tenantId = 'tenant_1') => {
  return jwt.sign(
    { id: `test_user_${role}`, role, tenantId },
    process.env.JWT_SECRET || 'test_secret',
    { expiresIn: '1h' }
  );
};

module.exports = { getToken };
