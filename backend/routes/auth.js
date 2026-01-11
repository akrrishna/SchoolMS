const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' });

  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

  const valid = await admin.comparePassword(password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  admin.lastLogin = new Date();
  await admin.save();

  const token = jwt.sign({ id: admin._id, role: admin.role, username: admin.username }, process.env.JWT_SECRET, {
    expiresIn: '12h',
  });

  res.json({
    token,
    admin: { id: admin._id, username: admin.username, role: admin.role, email: admin.email },
  });
});

router.get('/verify', async (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) return res.status(401).json({ message: 'Invalid token' });
    res.json({ admin });
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
});

router.post('/logout', (_req, res) => {
  // Client should discard token; kept for symmetry
  res.json({ message: 'Logged out' });
});

module.exports = router;

