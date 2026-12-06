// File: script.js
// Form validation that communicates through custom events.
// The form component only VALIDATES and DISPATCHES events.
// Three other components LISTEN for those events and update themselves.

// ---------- Validation rules: one function per field ----------
// Each rule returns an empty string when the value is valid,
// or an error message when it is not.
const rules = {
  rollNo(value) {
    if (value === '') return 'Roll number is required.';
    if (!/^[A-Z]{3,4}\d{4}$/.test(value)) {
      return 'Roll number must be 3 or 4 capital letters followed by 4 digits, such as BCA2301.';
    }
    return '';
  },
  fullName(value) {
    if (value === '') return 'Full name is required.';
    if (value.length < 2 || value.length > 60) return 'Full name must be 2 to 60 characters.';
    if (!/^[A-Za-z .'-]+$/.test(value)) return 'Full name may contain only letters, spaces, dots, hyphens and apostrophes.';
    return '';
  },
  email(value) {
    if (value === '') return 'E-mail address is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid e-mail address, such as aman.sharma@example.in.';
    return '';
  },
  income(value) {
    if (value === '') return 'Annual family income is required.';
    if (!/^\d+$/.test(value)) return 'Income must be a whole number of rupees, without commas.';
    if (Number(value) >= 250000) return 'Income must be less than ₹2,50,000 for this scholarship.';
    return '';
  }
};

// ---------- Component A: the form (validates and dispatches) ----------
function setupForm() {
  const form = document.querySelector('#scholarship-form');

  function validateField(input) {
    const value = input.value.trim();
    const message = rules[input.name](value);

    // A custom event carries the result in its detail property.
    // bubbles: true lets listeners on document receive it.
    input.dispatchEvent(new CustomEvent('field:validated', {
      bubbles: true,
      detail: { field: input.name, valid: message === '', message }
    }));
    return message === '';
  }

  // 'change' fires when the user leaves a field after editing it
  form.addEventListener('change', (event) => {
    if (event.target.name in rules) validateField(event.target);
  });

  // While typing, re-check only fields that already show an error
  form.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true') {
      validateField(event.target);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();                     // stop the normal page reload
    const inputs = Array.from(form.elements).filter((el) => el.name in rules);
    const results = inputs.map((input) => validateField(input));

    if (results.every(Boolean)) {
      const data = Object.fromEntries(new FormData(form));
      form.dispatchEvent(new CustomEvent('form:valid', { bubbles: true, detail: data }));
    } else {
      const firstInvalid = inputs[results.indexOf(false)];
      form.dispatchEvent(new CustomEvent('form:invalid', {
        bubbles: true,
        detail: { firstInvalid: firstInvalid.id }
      }));
    }
  });
}

// ---------- Component B: field messages (listens) ----------
function setupFieldMessages() {
  document.addEventListener('field:validated', (event) => {
    const { field, valid, message } = event.detail;
    const input = document.getElementById(field);
    input.setAttribute('aria-invalid', String(!valid));
    document.getElementById(`${field}-error`).textContent = message;
  });
}

// ---------- Component C: progress indicator (listens) ----------
function setupProgress() {
  const progress = document.querySelector('#progress');
  const validFields = new Set();
  document.addEventListener('field:validated', (event) => {
    const { field, valid } = event.detail;
    if (valid) validFields.add(field); else validFields.delete(field);
    progress.textContent = `${validFields.size} of ${Object.keys(rules).length} fields completed`;
  });
}

// ---------- Component D: error summary and success message (listens) ----------
function setupSummary() {
  const summary = document.querySelector('#error-summary');
  const list = document.querySelector('#error-list');

  document.addEventListener('form:invalid', (event) => {
    list.replaceChildren();
    document.querySelectorAll('input[aria-invalid="true"]').forEach((input) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${input.id}`;
      link.textContent = document.getElementById(`${input.id}-error`).textContent;
      item.append(link);
      list.append(item);
    });
    summary.hidden = false;
    document.getElementById(event.detail.firstInvalid).focus();
  });

  document.addEventListener('form:valid', (event) => {
    summary.hidden = true;
    const form = document.querySelector('#scholarship-form');
    const message = document.createElement('p');
    message.className = 'success';
    message.setAttribute('role', 'status');
    message.textContent = `Thank you, ${event.detail.fullName}. ` +
      `Application for roll number ${event.detail.rollNo} has been received.`;
    form.replaceWith(message);
  });
}

// ---------- Component E: event log (listens to all three events) ----------
function setupLog() {
  const log = document.querySelector('#event-log');
  ['field:validated', 'form:invalid', 'form:valid'].forEach((type) => {
    document.addEventListener(type, (event) => {
      const item = document.createElement('li');
      item.textContent = `${type} ${JSON.stringify(event.detail)}`;
      log.prepend(item);
    });
  });
}

setupFieldMessages();
setupProgress();
setupSummary();
setupLog();
setupForm();
