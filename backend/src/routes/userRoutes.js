import express from 'express';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { authenticate, requireInstructor } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users (Instructor only - DB Users tab)
router.get('/', authenticate, requireInstructor, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    const activeSessions = await Session.find({
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).select('userId updatedAt');

    const sessionMap = new Map();
    for (const s of activeSessions) {
      sessionMap.set(s.userId.toString(), s.updatedAt);
    }

    const result = users.map((u) => ({
      ...u.toSafeObject(),
      hasActiveSession: sessionMap.has(u._id.toString()),
      lastSessionAt: sessionMap.get(u._id.toString()) || null,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch DB users' });
  }
});

// DELETE /api/users/:id (Instructor only, cannot delete self)
router.delete('/:id', authenticate, requireInstructor, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete the currently logged-in account' });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Session.deleteMany({ userId: req.params.id });
    res.json({ message: 'User removed from MongoDB', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete user' });
  }
});

export default router;
