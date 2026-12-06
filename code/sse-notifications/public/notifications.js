// File: public/notifications.js
// EventSource opens the stream and reconnects by itself if the line drops.

const list = document.querySelector('#notices');
const statusBadge = document.querySelector('#status');
const unreadBadge = document.querySelector('#unread');
let unread = 0;

const source = new EventSource('/events');

source.addEventListener('open', () => {
  statusBadge.textContent = 'Live';
  statusBadge.className = 'status online';
});

source.addEventListener('error', () => {
  // readyState CONNECTING (0) means the browser is already retrying
  statusBadge.textContent = source.readyState === EventSource.CONNECTING
    ? 'Reconnecting…' : 'Disconnected';
  statusBadge.className = 'status offline';
});

// "notice" events, sent with  event: notice
source.addEventListener('notice', (event) => {
  const notice = JSON.parse(event.data);
  const item = document.createElement('li');
  item.className = notice.category;
  item.textContent = notice.title;                  // textContent: safe from HTML injection
  const meta = document.createElement('small');
  meta.textContent = `#${event.lastEventId} · ${notice.category} · ` +
    new Date(notice.time).toLocaleTimeString('en-IN');
  item.append(meta);
  list.prepend(item);

  if (document.hidden) {                            // count notices that arrive in a background tab
    unread += 1;
    unreadBadge.textContent = unread;
    unreadBadge.hidden = false;
    document.title = `(${unread}) Live Notices`;
  }
});

// "count" events: how many pages are listening
source.addEventListener('count', (event) => {
  const { listeners } = JSON.parse(event.data);
  document.querySelector('#listeners').textContent =
    `${listeners} page(s) are listening for notices.`;
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    unread = 0;
    unreadBadge.hidden = true;
    document.title = 'Live Notices – Student Portal';
  }
});
