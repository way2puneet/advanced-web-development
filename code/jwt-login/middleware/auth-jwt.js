// File: middleware/auth-jwt.js
// requireToken  – lets a request through only with a valid Bearer token
// requireRole   – lets it through only if the token's role matches
import jwt from 'jsonwebtoken';

const OPTIONS = { algorithms: ['HS256'], issuer: 'student-portal' };

export function requireToken(req, res, next) {
  const header = req.get('Authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET, OPTIONS);
    req.user = { id: Number(claims.sub), role: claims.role };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Access token expired' : 'Invalid access token';
    res.status(401).json({ error: message });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ error: 'Permission denied' });
    }
    next();
  };
}
