// File: db-mongo.js
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

const db = client.db(process.env.MONGODB_DB);
export const students = db.collection('students');

await students.createIndex({ rollNo: 1 }, { unique: true });

export async function closeDb() {
  await client.close();
}
