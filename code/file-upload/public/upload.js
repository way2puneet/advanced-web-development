// File: public/upload.js
// Front-end validation, image previews and an upload progress bar.
// These checks give quick feedback; the server checks everything again.

const MAX_SIZE = 2 * 1024 * 1024;     // must match the server
const MAX_FILES = 3;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'pdf'];

const input = document.querySelector('#documents');
const errorsList = document.querySelector('#file-errors');
const preview = document.querySelector('#preview');
const button = document.querySelector('#upload-btn');
const progress = document.querySelector('#progress');
const result = document.querySelector('#result');

function validate(files) {
  const errors = [];
  if (files.length === 0) errors.push('Please choose at least one file.');
  if (files.length > MAX_FILES) errors.push(`Choose at most ${MAX_FILES} files.`);
  for (const file of files) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_TYPES.includes(file.type) || !ALLOWED_EXT.includes(ext)) {
      errors.push(`${file.name}: only JPG, PNG and PDF files are allowed.`);
    }
    if (file.size > MAX_SIZE) {
      errors.push(`${file.name}: ${(file.size / 1024 / 1024).toFixed(2)} MB is larger than 2 MB.`);
    }
    if (file.size === 0) errors.push(`${file.name}: the file is empty.`);
  }
  return errors;
}

function showPreview(files) {
  preview.replaceChildren(...[...files].map((file) => {
    const item = document.createElement('li');
    if (file.type.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);            // a temporary local address
      img.alt = `Preview of ${file.name}`;
      img.onload = () => URL.revokeObjectURL(img.src);
      item.append(img);
    }
    item.append(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    return item;
  }));
}

input.addEventListener('change', () => {
  const files = [...input.files];
  const errors = validate(files);
  errorsList.replaceChildren(...errors.map((e) => {
    const li = document.createElement('li');
    li.textContent = e;
    return li;
  }));
  input.setAttribute('aria-invalid', String(errors.length > 0));
  showPreview(files);
  button.disabled = errors.length > 0;
  result.textContent = '';
});

document.querySelector('#upload-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const files = [...input.files];
  if (validate(files).length > 0) return;

  const formData = new FormData();
  files.forEach((file) => formData.append('documents', file));   // same field name as the server

  // XMLHttpRequest is used because it reports upload progress
  const xhr = new XMLHttpRequest();
  xhr.open('POST', '/api/v1/upload');
  xhr.upload.addEventListener('progress', (e) => {
    if (e.lengthComputable) progress.value = Math.round((e.loaded / e.total) * 100);
  });
  xhr.addEventListener('load', () => {
    progress.hidden = true;
    const data = JSON.parse(xhr.responseText);
    result.textContent = xhr.status === 201
      ? `${data.message}: ${data.files.map((f) => f.originalName).join(', ')}`
      : `Error ${xhr.status}: ${data.error}`;
    if (xhr.status === 201) {
      event.target.reset();
      preview.replaceChildren();
      button.disabled = true;
      loadServerFiles();
    }
  });
  xhr.addEventListener('error', () => {
    progress.hidden = true;
    result.textContent = 'Network error: the server could not be reached.';
  });
  progress.value = 0;
  progress.hidden = false;
  xhr.send(formData);
});

async function loadServerFiles() {
  const response = await fetch('/api/v1/files');
  const files = await response.json();
  const list = document.querySelector('#server-files');
  if (files.length === 0) {
    list.innerHTML = '<li>No files uploaded yet.</li>';
    return;
  }
  list.replaceChildren(...files.map((f) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = f.url;
    a.textContent = f.name;
    a.target = '_blank';
    li.append(a, ` (${f.sizeKB} KB)`);
    return li;
  }));
}

loadServerFiles();
