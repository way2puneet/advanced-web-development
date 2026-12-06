// File: mongo-reset.js
// Deletes the students collection, so that the practical can be repeated
// from the beginning (mongo-insert.js would otherwise fail with
// a duplicate-key error the second time).
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);
  const existing = await db.listCollections({ name: 'students' }).toArray();
  if (existing.length > 0) {
    await db.collection('students').drop();
    console.log('Collection students dropped.');
  } else {
    console.log('Collection students does not exist. Nothing to drop.');
  }
} finally {
  await client.close();
}
