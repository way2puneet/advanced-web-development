// File: lazy.js
// Lazy-loads every <img data-src="..."> with the Intersection Observer API.

const images = document.querySelectorAll('img[data-src]');
const counter = document.querySelector('#loaded');
const log = document.querySelector('#log');
let count = 0;

function addLog(text) {
  const item = document.createElement('li');
  item.textContent = text;
  log.append(item);
  log.parentElement.scrollTop = log.parentElement.scrollHeight;
}

function loadImage(img) {
  const name = img.dataset.src.split('/').pop();
  img.addEventListener('load', () => {
    img.classList.add('loaded');
    count += 1;
    counter.textContent = `${count} of ${images.length} photographs loaded`;
    addLog(`Loaded ${name}`);
  }, { once: true });
  img.addEventListener('error', () => addLog(`Could not load ${name}`), { once: true });

  img.src = img.dataset.src;          // the download starts here
  img.removeAttribute('data-src');
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      loadImage(entry.target);
      observer.unobserve(entry.target); // each image is loaded only once
    });
  }, {
    root: null,                         // the browser viewport
    rootMargin: '200px 0px',            // start 200 px before the image is visible
    threshold: 0                        // as soon as one pixel is inside
  });

  images.forEach((img) => observer.observe(img));
  addLog(`Observing ${images.length} images`);
} else {
  // Very old browsers: load everything at once
  images.forEach(loadImage);
}
