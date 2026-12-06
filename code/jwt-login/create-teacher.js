// File: create-teacher.js
// Creates one teacher account, used to test the role check.
import { createUser } from './data/userStore.js';

const password = process.env.TEACHER_PASSWORD ?? '';
if (password.length < 8 || password.length > 64) {
  console.error('Set TEACHER_PASSWORD (8 to 64 characters) in .env first.');
  process.exit(1);
}
try {
  const teacher = await createUser({
    name: 'Harjeet Kaur', email: 'harjeet.kaur@example.in', password, role: 'teacher'
  });
  console.log('Teacher account created:', teacher);
} catch (err) {
  console.error('Could not create the teacher account:', err.message);
}
