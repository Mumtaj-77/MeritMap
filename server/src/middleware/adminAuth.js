const { timingSafeEqual } = require('node:crypto');

function adminAuth(req, res, next) {
  const configuredKey = process.env.ADMIN_KEY;
  const suppliedKey = req.get('x-admin-key');

  if (typeof configuredKey !== 'string' || configuredKey.length === 0
    || typeof suppliedKey !== 'string') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const expected = Buffer.from(configuredKey);
  const supplied = Buffer.from(suppliedKey);

  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return next();
}

module.exports = adminAuth;
