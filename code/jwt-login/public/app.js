// File: public/app.js
// The token is kept in sessionStorage: it is removed when the tab is closed.
// (A production system would usually keep it in memory or in an HttpOnly
// cookie to reduce the risk from cross-site scripting.)
const message = document.querySelector('#message');
const forms = document.querySelector('#auth-forms');
const dashboard = document.querySelector('#dashboard');

function show(text) {
  message.textContent = text;
}

async function callApi(path, options = {}) {
  const token = sessionStorage.getItem('accessToken');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`/api/v1/auth${path}`, { ...options, headers });
  const body = response.status === 204 ? null : await response.json();
  return { status: response.status, ok: response.ok, body };
}

document.querySelector('#register-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const result = await callApi('/register', { method: 'POST', body: JSON.stringify(data) });
  show(result.ok
    ? `Registered ${result.body.email} (status ${result.status}). You can now log in.`
    : `Registration failed (${result.status}): ${result.body.error}`);
  if (result.ok) event.target.reset();
});

document.querySelector('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const result = await callApi('/login', { method: 'POST', body: JSON.stringify(data) });
  if (!result.ok) {
    show(`Login failed (${result.status}): ${result.body.error}`);
    return;
  }
  sessionStorage.setItem('accessToken', result.body.accessToken);
  sessionStorage.setItem('expiresAt', Date.now() + result.body.expiresIn * 1000);
  event.target.reset();
  show(`Logged in as ${result.body.user.name}.`);
  loadProfile();
});

async function loadProfile() {
  const result = await callApi('/profile');
  if (!result.ok) {
    sessionStorage.clear();
    forms.hidden = false;
    dashboard.hidden = true;
    if (result.status === 401) show(`Please log in again: ${result.body.error}.`);
    return;
  }
  document.querySelector('#profile').textContent = JSON.stringify(result.body, null, 2);
  const expires = new Date(Number(sessionStorage.getItem('expiresAt')));
  document.querySelector('#expiry').textContent =
    `Token expires at ${expires.toLocaleTimeString('en-IN')}.`;
  forms.hidden = true;
  dashboard.hidden = false;
}

document.querySelector('#staff-btn').addEventListener('click', async () => {
  const result = await callApi('/staff-notices');
  show(result.ok
    ? `Staff notices: ${result.body.map((n) => n.title).join('; ')}`
    : `Status ${result.status}: ${result.body.error}`);
});

document.querySelector('#logout-btn').addEventListener('click', () => {
  // With JWTs, logging out means the client forgets the token
  sessionStorage.clear();
  forms.hidden = false;
  dashboard.hidden = true;
  show('Logged out.');
});

if (sessionStorage.getItem('accessToken')) loadProfile();
