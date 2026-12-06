// File: server.js
// One Node.js server does two jobs on the same port:
//   1. Express sends the chat page (HTTP)
//   2. ws keeps a WebSocket connection open with every browser
import http from 'node:http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = process.env.PORT ?? 3000;
const MAX_LENGTH = 300;                       // longest message allowed

const app = express();
app.use(express.static('public'));

const server = http.createServer(app);        // the HTTP server used by Express
const wss = new WebSocketServer({ server, path: '/chat', maxPayload: 4096 });

// Sends one JavaScript object, as JSON text, to every connected browser
function broadcast(data) {
  const text = JSON.stringify(data);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(text);
  }
}

function onlineUsers() {
  return [...wss.clients].filter((c) => c.userName).map((c) => c.userName);
}

wss.on('connection', (socket, req) => {
  console.log('New connection from', req.socket.remoteAddress);
  socket.isAlive = true;
  socket.on('pong', () => { socket.isAlive = true; });

  socket.on('message', (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      return socket.send(JSON.stringify({ type: 'error', text: 'Message must be JSON' }));
    }

    // 1. The first message must be "join" with a name
    if (data.type === 'join') {
      const name = String(data.name ?? '').trim().slice(0, 30);
      if (name.length < 2) {
        return socket.send(JSON.stringify({ type: 'error', text: 'Name must have at least 2 characters' }));
      }
      socket.userName = name;
      console.log(`${name} joined`);
      broadcast({ type: 'system', text: `${name} joined the chat`, time: Date.now() });
      broadcast({ type: 'users', users: onlineUsers() });
      return;
    }

    // 2. Chat messages are accepted only after joining
    if (data.type === 'chat') {
      if (!socket.userName) {
        return socket.send(JSON.stringify({ type: 'error', text: 'Join the chat first' }));
      }
      const text = String(data.text ?? '').trim();
      if (text === '' || text.length > MAX_LENGTH) {
        return socket.send(JSON.stringify({ type: 'error', text: `Message must be 1 to ${MAX_LENGTH} characters` }));
      }
      broadcast({ type: 'chat', from: socket.userName, text, time: Date.now() });
      return;
    }

    // 3. "typing" is passed on to everybody except the sender
    if (data.type === 'typing' && socket.userName) {
      for (const client of wss.clients) {
        if (client !== socket && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ type: 'typing', from: socket.userName }));
        }
      }
    }
  });

  socket.on('close', () => {
    if (socket.userName) {
      console.log(`${socket.userName} left`);
      broadcast({ type: 'system', text: `${socket.userName} left the chat`, time: Date.now() });
      broadcast({ type: 'users', users: onlineUsers() });
    }
  });
});

// Every 30 seconds, close connections that did not answer the last ping
const heartbeat = setInterval(() => {
  for (const client of wss.clients) {
    if (!client.isAlive) {
      client.terminate();
      continue;
    }
    client.isAlive = false;
    client.ping();
  }
}, 30000);
wss.on('close', () => clearInterval(heartbeat));

server.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});
