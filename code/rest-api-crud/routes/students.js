// File: routes/students.js
import { Router } from 'express';
import * as store from '../data/studentStore.js';
import { validateStudent, pickStudentFields, COURSES }
  from '../validation/student.js';

const router = Router();

function getStudentOr404(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'ID must be a positive whole number' });
    return null;
  }
  const student = store.findById(id);
  if (!student) {
    res.status(404).json({ error: `Student ${id} not found` });
    return null;
  }
  return student;
}

router.post('/', (req, res) => {
  const data = pickStudentFields(req.body ?? {});
  const errors = validateStudent(data);
  if (errors.length > 0) {
    return res.status(400)
      .json({ error: 'Validation failed', details: errors });
  }
  if (store.isRollNoTaken(data.rollNo)) {
    return res.status(409).json({ error: 'Roll number already exists' });
  }
  const student = store.create(data);
  res.location(`/api/v1/students/${student.id}`);
  res.status(201).json(student);
});

router.get('/', (req, res) => {
  const { course } = req.query;
  if (course !== undefined && !COURSES.includes(course)) {
    return res.status(400)
      .json({ error: `course must be one of ${COURSES.join(', ')}` });
  }
  res.json(store.findAll(course));
});

router.get('/:id', (req, res) => {
  const student = getStudentOr404(req, res);
  if (student) {
    res.json(student);
  }
});

function updateStudent(req, res, partial) {
  const student = getStudentOr404(req, res);
  if (!student) return;
  const data = pickStudentFields(req.body ?? {});
  const errors = validateStudent(data, { partial });
  if (partial && Object.keys(data).length === 0) {
    errors.push('at least one field must be supplied');
  }
  if (errors.length > 0) {
    return res.status(400)
      .json({ error: 'Validation failed', details: errors });
  }
  if (data.rollNo && store.isRollNoTaken(data.rollNo, student.id)) {
    return res.status(409).json({ error: 'Roll number already exists' });
  }
  res.json(store.update(student.id, data));
}

router.put('/:id', (req, res) => updateStudent(req, res, false));
router.patch('/:id', (req, res) => updateStudent(req, res, true));

router.delete('/:id', (req, res) => {
  const student = getStudentOr404(req, res);
  if (!student) return;
  store.remove(student.id);
  res.status(204).end();
});

export default router;
