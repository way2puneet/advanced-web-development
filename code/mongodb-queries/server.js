// File: server.js
// An Express application that reads students from MongoDB.
// Run mongo-insert.js first so that the collection contains data.
import express from 'express';
import { students } from './db-mongo.js';

const app = express();
const PORT = process.env.PORT ?? 3000;
const COURSES = ['BCA', 'B.Sc.', 'B.Com'];

// GET /api/v1/students?course=BCA&sort=name
app.get('/api/v1/students', async (req, res, next) => {
  try {
    const { course, sort } = req.query;
    if (course !== undefined && !COURSES.includes(course)) {
      return res.status(400).json({ error: `course must be one of ${COURSES.join(', ')}` });
    }
    const filter = course ? { course } : {};
    const sortBy = sort === 'name' ? { name: 1 } : { rollNo: 1 };
    const list = await students
      .find(filter, { projection: { _id: 0 } })
      .sort(sortBy)
      .toArray();
    res.json(list);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/students/BCA2301
app.get('/api/v1/students/:rollNo', async (req, res, next) => {
  try {
    const student = await students.findOne(
      { rollNo: req.params.rollNo.toUpperCase() },
      { projection: { _id: 0 } }
    );
    if (!student) {
      return res.status(404).json({ error: `Student ${req.params.rollNo} not found` });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/stats – number of students in each course (aggregation)
app.get('/api/v1/stats', async (req, res, next) => {
  try {
    const stats = await students.aggregate([
      { $group: { _id: '$course', students: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, course: '$_id', students: '$students' } }
    ]).toArray();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Database error' });
});

app.listen(PORT, () => console.log(`MongoDB Student API on http://localhost:${PORT}`));
