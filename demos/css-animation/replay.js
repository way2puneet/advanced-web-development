// File: replay.js
// Restarts every CSS animation on the page when the button is clicked.
const button = document.querySelector('#replay');

button.addEventListener('click', () => {
  document.body.classList.add('restart');   // switch all animations off
  void document.body.offsetWidth;           // force the browser to apply the change
  document.body.classList.remove('restart'); // switch them on again from 0%
});
