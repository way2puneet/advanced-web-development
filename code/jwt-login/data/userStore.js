// File: data/userStore.js
// Stores users in data/users.json. Only the bcrypt HASH of each password is
// saved, never the password itself.
import { readFile, writeFile } from 'node:fs/promises';
import bcrypt from 'bcrypt';
import { ConflictError } from '../errors.js';

const FILE = new URL('./users.json', import.meta.url);
const SALT_ROUNDS = 12;

async function loadUsers() {
  try {
    return JSON.parse(await readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];      // the file does not exist yet
    throw err;
  }
}

async function saveUsers(users) {
  await writeFile(FILE, JSON.stringify(users, null, 2));
}

// The fields that may be sent to the browser (no passwordHash)
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

export async function createUser({ name, email, password, role = 'student' }) {
  const users = await loadUsers();
  const normalEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalEmail)) {
    throw new ConflictError('Email is already registered');
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const id = users.length === 0 ? 1 : Math.max(...users.map((u) => u.id)) + 1;
  const user = { id, name: name.trim(), email: normalEmail, role, passwordHash };
  users.push(user);
  await saveUsers(users);
  return publicUser(user);
}

export async function findUserById(id) {
  const user = (await loadUsers()).find((u) => u.id === id);
  return user ? publicUser(user) : null;
}

export async function verifyCredentials(email, password) {
  const user = (await loadUsers()).find((u) => u.email === email.trim().toLowerCase());
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? publicUser(user) : null;
}
