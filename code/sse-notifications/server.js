// File: server.js
// Server-Sent Events: the server keeps one HTTP response open for each
// browser and writes a new "event" into it whenever a notice is published.
import express from 'express';

const app = express();
const PORT = process.env.PORT ?? 3000;
const CATEGORIES = ['general', 'exam', 'fee', 'urgent'];

app.use(express.static('public'));
app.use(express.json({ limit: '10kb' }));

const clients = new Set();     // open response objects, one per browser tab
const history = [];            // the last 20 notices, used to fill gaps
let nextId = 1;

// Writes one event in the SSE text format:
//   id: 3
//   event: notice
//   data: {"title":"..."}
//   (blank line)
function sendEvent(res, { id, event, data }) {
  if (id !== undefined) res.write(`id: ${id}\n`);
  if (event) res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// ---------- The event stream ----------
app.get('/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',     // tells the browser this is SSE
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.flushHeaders();                         // send the headers immediately
  res.write('retry: 5000\n\n');               // reconnect after 5 s if the line drops

  // After a reconnection the browser sends the ID of the last event it saw
  const lastId = Number(req.get('Last-Event-ID') ?? 0);
  history.filter((n) => n.id > lastId)
    .forEach((n) => sendEvent(res, { id: n.id, event: 'notice', data: n }));

  clients.add(res);
  broadcastCount();
  console.log(`Client connected. Open connections: ${clients.size}`);

  req.on('close', () => {                     // the tab was closed or reloaded
    clients.delete(res);
    broadcastCount();
    console.log(`Client disconnected. Open connections: ${clients.size}`);
  });
});

function broadcast(message) {
  for (const res of clients) sendEvent(res, message);
}

function broadcastCount() {
  broadcast({ event: 'count', data: { listeners: clients.size } });
}

// A comment line every 25 seconds keeps proxies from closing an idle stream
setInterval(() => {
  for (const res of clients) res.write(': heartbeat\n\n');
}, 25000);

// ---------- Publishing a notice (used by admin.html) ----------
app.post('/api/v1/notices', (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const category = req.body?.category ?? 'general';
  if (title.length < 3 || title.length > 120) {
    return res.status(400).json({ error: 'title must be 3 to 120 characters' });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of ${CATEGORIES.join(', ')}` });
  }
  const notice = { id: nextId++, title, category, time: new Date().toISOString() };
  history.push(notice);
  if (history.length > 20) history.shift();
  broadcast({ id: notice.id, event: 'notice', data: notice });
  res.status(201).json({ ...notice, deliveredTo: clients.size });
});

app.get('/api/v1/notices', (req, res) => res.json(history));

app.listen(PORT, () => {
  console.log(`Notification server running at http://localhost:${PORT}`);
  console.log(`Admin page: http://localhost:${PORT}/admin.html`);
});
