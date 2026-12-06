// File: app.js
// 1. Registers the service worker.
// 2. Loads the notices from notices.json and shows where they came from.
// 3. Shows an Online / Offline badge.
// 4. Offers an "Install this app" button when the browser allows it.

// ---------- 1. Register the service worker ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      // './sw.js' (relative path) works in any folder, including a sub-folder
      const reg = await navigator.serviceWorker.register('./sw.js');
      console.log('Service worker registered. Scope:', reg.scope);
    } catch (err) {
      console.error('Service worker registration failed:', err);
    }
  });
} else {
  console.log('Service workers are not supported in this browser.');
}

// ---------- 2. Load the notices ----------
async function loadNotices() {
  const list = document.querySelector('#notices');
  const source = document.querySelector('#source');
  try {
    // cache: 'no-cache' makes the browser check with the server every time,
    // so an old copy in the browser's HTTP cache is not mistaken for fresh data
    const response = await fetch('notices.json', { cache: 'no-cache' });
    const notices = await response.json();
    list.replaceChildren(...notices.map((n) => {
      const item = document.createElement('li');
      item.textContent = n.title;
      return item;
    }));
    // The service worker adds this header when it answers from the cache
    const fromCache = response.headers.get('X-From-Cache') === 'yes';
    source.textContent = fromCache
      ? 'Showing saved notices (from the service worker cache).'
      : `Notices updated at ${new Date().toLocaleTimeString('en-IN')} (from the network).`;
  } catch {
    list.replaceChildren();
    source.textContent = 'Notices could not be loaded.';
  }
}
loadNotices();

// ---------- 3. Online / Offline badge ----------
const badge = document.querySelector('#network');
function showNetworkStatus() {
  const online = navigator.onLine;
  badge.textContent = online ? 'Online' : 'Offline';
  badge.className = `network ${online ? 'online' : 'offline'}`;
}
window.addEventListener('online', () => { showNetworkStatus(); loadNotices(); });
window.addEventListener('offline', showNetworkStatus);
showNetworkStatus();

// ---------- 4. Install button (Chrome and Edge) ----------
let installEvent = null;
const installButton = document.querySelector('#install');

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();             // keep the event to use it on our button
  installEvent = event;
  installButton.hidden = false;
});

installButton.addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  const { outcome } = await installEvent.userChoice;
  console.log('Install prompt result:', outcome);
  installEvent = null;
  installButton.hidden = true;
});
