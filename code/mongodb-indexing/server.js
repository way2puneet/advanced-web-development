// File: server.js
// The search API. Its speed depends on the indexes that exist.
import express from 'express';
import { students } from './db.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

// GET /api/v1/students/search?course=BCA&city=Ludhiana&minMarks=80&limit=20
app.get('/api/v1/students/search', async (req, res, next) => {
  try {
    const { course, city } = req.query;
    const minMarks = Number(req.query.minMarks ?? 0);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);   // never more than 100
    if (!course || !city || !Number.isFinite(minMarks) || !Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({ error: 'course, city, minMarks and limit (1-100) are needed' });
    }

    const start = performance.now();
    const results = await students
      .find(
        { course, city, marks: { $gte: minMarks } },
        { projection: { _id: 0, rollNo: 1, name: 1, marks: 1 } }   // only the needed fields
      )
      .sort({ marks: -1 })
      .limit(limit)                                                  // only the needed rows
      .toArray();
    const dbMs = performance.now() - start;

    res.set('X-DB-Time', `${dbMs.toFixed(1)}ms`);
    res.json({ count: results.length, dbTimeMs: Number(dbMs.toFixed(1)), results });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/students/S000123 – uses the unique rollNo index
app.get('/api/v1/students/:rollNo', async (req, res, next) => {
  try {
    const student = await students.findOne({ rollNo: req.params.rollNo },
      { projection: { _id: 0 } });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Database error' });
});

app.listen(PORT, () => console.log(`Search API on http://localhost:${PORT}`));
