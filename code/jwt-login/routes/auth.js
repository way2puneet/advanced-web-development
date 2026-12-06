// File: routes/auth.js
// POST /register, POST /login, GET /profile, GET /staff-notices
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { createUser, verifyCredentials, findUserById } from '../data/userStore.js';
import { requireToken, requireRole } from '../middleware/auth-jwt.js';

const router = Router();
const EXPIRES_IN_SECONDS = 15 * 60;            // 15 minutes
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60 ||
      typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) ||
      typeof password !== 'string' || password.length < 8 || password.length > 64) {
    return res.status(400).json({ error:
      'name (2-60 characters), a valid email and a password of 8 to 64 characters are required' });
  }
  res.status(201).json(await createUser({ name, email, password }));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = typeof email === 'string' && typeof password === 'string'
    ? await verifyCredentials(email, password) : null;
  if (!user) {
    // The same message for a wrong e-mail and a wrong password
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const accessToken = jwt.sign(
    { sub: String(user.id), role: user.role },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: EXPIRES_IN_SECONDS, issuer: 'student-portal' }
  );
  res.json({ accessToken, tokenType: 'Bearer', expiresIn: EXPIRES_IN_SECONDS, user });
});

router.get('/profile', requireToken, async (req, res) => {
  const user = await findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.get('/staff-notices', requireToken, requireRole('teacher'), (req, res) => {
  res.json([{ id: 1, title: 'Marks entry closes Friday' }]);
});

export default router;
