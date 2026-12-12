import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Session from '../models/Session.js';

const JWT_SECRET = process.env.JWT_SECRET || 'labpulse_academic_secret_2026';

export function signToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function createMongoSession(user, token) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await Session.create({
    userId: user._id,
    token,
    role: user.role,
    isActive: true,
    expiresAt,
  });
}

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    const activeSession = await Session.findOne({
      token,
      isActive: true,
      expiresAt: { $gt: new Date() },
    });

    if (!activeSession) {
      return res.status(401).json({ message: 'Session expired or logged out' });
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ message: 'User account not found' });
    }

    req.user = user;
    req.token = token;
    req.session = activeSession;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireInstructor(req, res, next) {
  if (!req.user || req.user.role !== 'Instructor') {
    return res.status(403).json({ message: 'Instructor privileges required' });
  }
  next();
}
