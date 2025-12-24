const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token required' });
    req.user = jwt.verify(token, 'secret123');  // ← ИЗМЕНИ НА 'secret123'
    next();
  } catch (e) {
    console.error('Token verify error:', e.message);
    res.status(401).json({ error: 'Invalid token' });
  }
};
