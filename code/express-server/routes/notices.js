// File: routes/notices.js
// A Router groups the routes that begin with /api/v1/notices.
import { Router } from 'express';

const router = Router();

const notices = [
  { id: 1, title: 'Library open on Saturday' },
  { id: 2, title: 'Practical examinations begin on 2 February' }
];

// GET /api/v1/notices  – all notices
router.get('/', (req, res) => {
  res.json(notices);
});

// GET /api/v1/notices/2 – one notice; :id is a route parameter
router.get('/:id', (req, res) => {
  const notice = notices.find((n) => n.id === Number(req.params.id));
  if (!notice) {
    return res.status(404).json({ error: 'Notice not found' });
  }
  res.json(notice);
});

// POST /api/v1/notices – add a notice sent as JSON: {"title": "..."}
router.post('/', (req, res) => {
  const title = req.body?.title?.trim();
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (title.length > 100) {
    return res.status(400).json({ error: 'Title must be at most 100 characters' });
  }
  const notice = { id: notices.length + 1, title };
  notices.push(notice);
  res.status(201).json(notice);
});

export default router;
