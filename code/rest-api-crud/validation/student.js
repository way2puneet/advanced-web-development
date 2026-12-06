// File: validation/student.js
export const COURSES = ['BCA', 'B.Sc.', 'B.Com'];
const ROLL_PATTERN = /^[A-Z]{3,4}\d{4}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudent(data, { partial = false } = {}) {
  const errors = [];
  const check = (field, ok, message) => {
    if (partial && data[field] === undefined) return;
    if (!ok) errors.push(message);
  };

  check('rollNo', ROLL_PATTERN.test(data.rollNo ?? ''),
    'rollNo must be 3 or 4 capital letters followed by 4 digits');
  check('name', typeof data.name === 'string' &&
    data.name.trim().length >= 2 && data.name.trim().length <= 60,
    'name must be 2 to 60 characters');
  check('course', COURSES.includes(data.course),
    `course must be one of ${COURSES.join(', ')}`);
  check('semester', Number.isInteger(data.semester) &&
    data.semester >= 1 && data.semester <= 6,
    'semester must be a whole number from 1 to 6');
  check('email', EMAIL_PATTERN.test(data.email ?? ''),
    'email must be a valid e-mail address');
  return errors;
}

export function pickStudentFields(data) {
  const fields = ['rollNo', 'name', 'course', 'semester', 'email'];
  const trim = (v) => (typeof v === 'string' ? v.trim() : v);
  return Object.fromEntries(fields
    .filter((f) => data[f] !== undefined).map((f) => [f, trim(data[f])]));
}
