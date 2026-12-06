// File: server.js
import express from 'express';
import authRouter from './routes/auth.js';
import { ConflictError } from './errors.js';

// Stop at once if the secret is missing or too short
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set in .env and be at least 32 characters long.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.static('public'));
app.use(express.json({ limit: '10kb' }));
app.use('/api/v1/auth', authRouter);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
  if (err instanceof ConflictError) {
    return res.status(409).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Auth API on http://localhost:${PORT}`));
