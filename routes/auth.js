const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

const USERS = {
  admin: { id: 1, username: 'admin', password: 'admin123', is_admin: true },
  user1: { id: 2, username: 'user1', password: 'user123', is_admin: false }
};

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS[username];
  
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid' });
  }

  const token = jwt.sign({ 
    id: user.id, 
    username, 
    is_admin: user.is_admin 
  }, 'secret123', { expiresIn: '7d' });
  
  res.json({ token, user: { username, is_admin: user.is_admin } });
});

module.exports = router;
