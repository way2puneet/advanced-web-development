// File: script.js
// Keyboard and ARIA behaviour for the tabs, the FAQ and the alert button.

// ---------- 1. Tabs: click, Left/Right arrows, Home and End ----------
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function selectTab(newTab) {
  tabs.forEach((tab) => {
    const selected = tab === newTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;          // roving tabindex
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  newTab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      selectTab(next);
    }
  });
});

// ---------- 2. FAQ: one delegated listener toggles aria-expanded ----------
const faq = document.querySelector('.faq');

faq.addEventListener('click', (event) => {
  const button = event.target.closest('button[aria-expanded]');
  if (!button) return;
  const isOpen = button.getAttribute('aria-expanded') === 'true';
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.setAttribute('aria-expanded', String(!isOpen));
  panel.hidden = isOpen;
});

// ---------- 3. Toggle button with aria-pressed and a live region ----------
const subscribe = document.querySelector('#subscribe');
const status = document.querySelector('#status');

subscribe.addEventListener('click', () => {
  const pressed = subscribe.getAttribute('aria-pressed') === 'true';
  subscribe.setAttribute('aria-pressed', String(!pressed));
  status.textContent = pressed
    ? 'E-mail alerts switched off.'
    : 'E-mail alerts switched on. You will receive new notices by e-mail.';
});
