// File: server.js
// Receives files with Multer, checks them again on the server and stores
// them in the uploads folder with a safe, unique name.
import path from 'node:path';
import crypto from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { readdir, stat, open, unlink } from 'node:fs/promises';
import express from 'express';
import multer from 'multer';

const app = express();
const PORT = process.env.PORT ?? 3000;
const UPLOAD_DIR = path.resolve('uploads');
const MAX_SIZE = 2 * 1024 * 1024;          // 2 MB
const MAX_FILES = 3;
const ALLOWED = {                           // MIME type -> allowed extensions
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'application/pdf': ['.pdf']
};

mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Where and under what name each file is saved ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    // Never trust the original name: build a new one from the date and random bytes
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  }
});

// ---------- Which files are accepted ----------
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExt = ALLOWED[file.mimetype];
  if (!allowedExt || !allowedExt.includes(ext)) {
    const err = new Error(`${file.originalname}: only JPG, PNG and PDF files are allowed`);
    err.code = 'INVALID_TYPE';
    return cb(err);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE, files: MAX_FILES }
});

// ---------- Check the first bytes ("magic number") of a saved file ----------
// The browser reports the type itself, so a renamed .txt file could claim to be
// image/png. Real JPG, PNG and PDF files always begin with these bytes.
const SIGNATURES = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'application/pdf': [0x25, 0x50, 0x44, 0x46]          // "%PDF"
};

async function hasValidSignature(file) {
  const expected = SIGNATURES[file.mimetype];
  const handle = await open(file.path, 'r');
  try {
    const { buffer } = await handle.read(Buffer.alloc(expected.length), 0, expected.length, 0);
    return expected.every((byte, i) => buffer[i] === byte);
  } finally {
    await handle.close();
  }
}

app.use(express.static('public'));
// Stored files can be opened from /uploads. Only JPG, PNG and PDF files are
// accepted, and nosniff stops the browser from guessing a different type.
app.use('/uploads', express.static(UPLOAD_DIR, {
  setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff')
}));

// ---------- POST /api/v1/upload : field name "documents" ----------
app.post('/api/v1/upload', upload.array('documents', MAX_FILES), async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'Please choose at least one file' });
  }
  for (const f of req.files) {
    if (!(await hasValidSignature(f))) {
      await Promise.all(req.files.map((x) => unlink(x.path)));   // keep nothing from this request
      return res.status(400).json({ error: `${f.originalname}: the file content is not a real ${f.mimetype} file` });
    }
  }
  const saved = req.files.map((f) => ({
    originalName: f.originalname,
    savedAs: f.filename,
    type: f.mimetype,
    sizeKB: Number((f.size / 1024).toFixed(1)),
    url: `/uploads/${f.filename}`
  }));
  console.log(`Saved ${saved.length} file(s):`, saved.map((f) => f.savedAs).join(', '));
  res.status(201).json({ message: `${saved.length} file(s) uploaded`, files: saved });
});

// ---------- GET /api/v1/files : list stored files ----------
app.get('/api/v1/files', async (req, res, next) => {
  try {
    const names = (await readdir(UPLOAD_DIR)).filter((n) => !n.startsWith('.'));
    const files = await Promise.all(names.map(async (name) => {
      const info = await stat(path.join(UPLOAD_DIR, name));
      return { name, sizeKB: Number((info.size / 1024).toFixed(1)), url: `/uploads/${name}` };
    }));
    res.json(files);
  } catch (err) {
    next(err);
  }
});

// ---------- Errors from Multer and from fileFilter ----------
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: `Each file must be at most ${MAX_SIZE / 1024 / 1024} MB`,
      LIMIT_FILE_COUNT: `You can upload at most ${MAX_FILES} files at a time`,
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field'
    };
    return res.status(400).json({ error: messages[err.code] ?? err.message });
  }
  if (err.code === 'INVALID_TYPE') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Upload failed' });
});

app.listen(PORT, () => console.log(`Upload server running at http://localhost:${PORT}`));
