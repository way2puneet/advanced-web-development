// File: db.js
import { MongoClient } from 'mongodb';

export const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

export const db = client.db(process.env.MONGODB_DB);
export const students = db.collection('students');

export async function closeDb() {
  await client.close();
}
