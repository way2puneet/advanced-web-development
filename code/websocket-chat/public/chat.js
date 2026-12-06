// File: public/chat.js
// Browser side of the chat: opens a WebSocket and shows incoming messages.

const statusBadge = document.querySelector('#status');
const messages = document.querySelector('#messages');
const typingLine = document.querySelector('#typing');
const joinForm = document.querySelector('#join-form');
const chatForm = document.querySelector('#chat-form');
let myName = '';
let socket;

// ws:// for http pages and wss:// (secure) for https pages
const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/chat`;

function setStatus(text, state) {
  statusBadge.textContent = text;
  statusBadge.className = `status ${state}`;
}

function addMessage(text, className, meta) {
  const item = document.createElement('li');
  if (className) item.className = className;
  if (meta) {
    const info = document.createElement('div');
    info.className = 'meta';
    info.textContent = meta;
    item.append(info);
  }
  // textContent, never innerHTML: a message such as <script> is shown as text
  item.append(document.createTextNode(text));
  messages.append(item);
  messages.scrollTop = messages.scrollHeight;
}

function connect() {
  socket = new WebSocket(url);

  socket.addEventListener('open', () => {
    setStatus('Connected', 'online');
    if (myName) socket.send(JSON.stringify({ type: 'join', name: myName }));  // rejoin
  });

  socket.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);
    const time = data.time ? new Date(data.time).toLocaleTimeString('en-IN') : '';

    if (data.type === 'chat') {
      addMessage(data.text, data.from === myName ? 'mine' : '', `${data.from} · ${time}`);
      typingLine.textContent = '';
    } else if (data.type === 'system') {
      addMessage(`${data.text} (${time})`, 'system');
    } else if (data.type === 'users') {
      document.querySelector('#count').textContent = data.users.length;
      document.querySelector('#users').replaceChildren(...data.users.map((u) => {
        const li = document.createElement('li');
        li.textContent = u;
        return li;
      }));
    } else if (data.type === 'typing') {
      typingLine.textContent = `${data.from} is typing…`;
      clearTimeout(typingLine.timer);
      typingLine.timer = setTimeout(() => { typingLine.textContent = ''; }, 2000);
    } else if (data.type === 'error') {
      addMessage(data.text, 'error');
    }
  });

  socket.addEventListener('close', () => {
    setStatus('Disconnected – retrying…', 'offline');
    setTimeout(connect, 3000);              // try again after 3 seconds
  });
}

joinForm.addEventListener('submit', (event) => {
  event.preventDefault();
  myName = document.querySelector('#name').value.trim();
  if (myName.length < 2) return;
  socket.send(JSON.stringify({ type: 'join', name: myName }));
  joinForm.hidden = true;
  chatForm.hidden = false;
  document.querySelector('#text').focus();
});

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#text');
  const text = input.value.trim();
  if (text === '' || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify({ type: 'chat', text }));
  input.value = '';
});

let lastTyping = 0;
document.querySelector('#text').addEventListener('input', () => {
  if (Date.now() - lastTyping > 1000 && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'typing' }));
    lastTyping = Date.now();
  }
});

connect();
