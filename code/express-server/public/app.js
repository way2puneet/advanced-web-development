// File: public/app.js
// Browser code: reads and adds notices through the server's API.
const list = document.querySelector('#notices');
const form = document.querySelector('#notice-form');
const message = document.querySelector('#message');

async function showNotices() {
  const response = await fetch('/api/v1/notices');
  const notices = await response.json();
  list.replaceChildren(...notices.map((n) => {
    const li = document.createElement('li');
    li.textContent = `${n.id}. ${n.title}`;
    return li;
  }));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value;
  const response = await fetch('/api/v1/notices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  const data = await response.json();
  message.textContent = response.ok
    ? `Added notice ${data.id} (status ${response.status})`
    : `Error ${response.status}: ${data.error}`;
  form.reset();
  showNotices();
});

showNotices();
