// File: server.js
// A simple web server with Express: static files, routes, middleware,
// a 404 handler and an error handler.
import express from 'express';
import noticesRouter from './routes/notices.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

// ---------- Middleware (runs for every request, in this order) ----------

// 1. Our own logging middleware
app.use((req, res, next) => {
  const time = new Date().toLocaleTimeString('en-IN');
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();                                   // pass control to the next function
});

// 2. Built-in middleware: serve files from the public folder
app.use(express.static('public'));

// 3. Built-in middleware: read JSON request bodies into req.body
app.use(express.json({ limit: '10kb' }));

// ---------- Routes ----------
app.get('/api/v1/time', (req, res) => {
  res.json({ serverTime: new Date().toISOString() });
});

app.get('/hello/:name', (req, res) => {
  // res.send() with text; the name comes from the address
  res.type('text').send(`Hello, ${req.params.name}! Welcome to the Express server.`);
});

app.use('/api/v1/notices', noticesRouter);

// ---------- 404 handler: no route matched ----------
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ---------- Error handler: has four parameters ----------
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
