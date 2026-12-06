// File: server.js
import express from 'express';
import { getStudents, getStudent, addStudent } from './data/studentData.js';
import { getOrSetCache, clearStudentCache, getStats } from './cache.js';
import { redis } from './redisClient.js';

const app = express();
const PORT = process.env.PORT ?? 3000;
const COURSES = ['BCA', 'B.Sc.', 'B.Com'];

app.use(express.json({ limit: '10kb' }));

// Middleware that measures how long each request takes
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    res.set('X-Response-Time', `${ms.toFixed(1)}ms`);
    console.log(`${req.method} ${req.originalUrl} ${res.get('X-Cache') ?? ''} ${ms.toFixed(1)} ms`);
    return originalJson(body);
  };
  next();
});

// GET /api/v1/students?course=BCA  (cached)
app.get('/api/v1/students', async (req, res, next) => {
  try {
    const { course } = req.query;
    if (course !== undefined && !COURSES.includes(course)) {
      return res.status(400).json({ error: `course must be one of ${COURSES.join(', ')}` });
    }
    const key = `students:${course ?? 'all'}`;
    const { data, source } = await getOrSetCache(key, () => getStudents(course));
    res.set('X-Cache', source);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/students/BCA2301  (cached)
app.get('/api/v1/students/:rollNo', async (req, res, next) => {
  try {
    const rollNo = req.params.rollNo.toUpperCase();
    const { data, source } = await getOrSetCache(`student:${rollNo}`, () => getStudent(rollNo));
    res.set('X-Cache', source);
    if (!data) return res.status(404).json({ error: `Student ${rollNo} not found` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/students  (changes data, so the cached lists become stale)
app.post('/api/v1/students', async (req, res, next) => {
  try {
    const { rollNo, name, course, semester } = req.body ?? {};
    if (!/^[A-Z]{3,4}\d{4}$/.test(rollNo ?? '') || typeof name !== 'string' ||
        name.trim().length < 2 || !COURSES.includes(course) ||
        !Number.isInteger(semester) || semester < 1 || semester > 6) {
      return res.status(400).json({ error: 'rollNo, name, course and semester (1-6) are required' });
    }
    const student = await addStudent({ rollNo, name: name.trim(), course, semester });
    const removed = await clearStudentCache();
    res.status(201).json({ student, cacheKeysRemoved: removed });
  } catch (err) {
    next(err);
  }
});

app.get('/api/v1/cache/stats', async (req, res) => res.json(await getStats()));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => console.log(`Cached Student API on http://localhost:${PORT}`));

// Close the Redis connection cleanly when Ctrl+C is pressed
process.on('SIGINT', async () => {
  server.close();
  await redis.quit();
  console.log('Server stopped and Redis connection closed.');
  process.exit(0);
});
