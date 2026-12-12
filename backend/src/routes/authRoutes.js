import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { authenticate, createMongoSession, signToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, usnOrFacultyId, role, email, password } = req.body;

    if (!fullName || !usnOrFacultyId || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const validRole = role === 'Instructor' ? 'Instructor' : 'Student';
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: fullName.trim(),
      usnOrFacultyId: usnOrFacultyId.trim(),
      role: validRole,
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken(user);
    await createMongoSession(user, token);

    res.status(201).json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    await createMongoSession(user, token);

    res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
});

// POST /api/auth/demo
router.post('/demo', async (req, res) => {
  try {
    const { role } = req.body;
    const targetRole = role === 'Instructor' ? 'Instructor' : 'Student';

    const user = await User.findOne({ role: targetRole }).sort({ createdAt: 1 });

    if (!user) {
      return res
        .status(404)
        .json({ message: `No ${targetRole} account found in MongoDB` });
    }

    const token = signToken(user);
    await createMongoSession(user, token);

    res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Demo login failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res) => {
  try {
    await Session.updateOne(
      { _id: req.session._id },
      { $set: { isActive: false } }
    );
    res.json({ message: 'Logged out and session closed in MongoDB' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Logout failed' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

export default router;
