// File: mongo-test.js
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000
});

try {
  await client.connect();
  const reply = await client.db('admin').command({ ping: 1 });
  console.log('Connected to MongoDB. Ping reply ok =', reply.ok);
} catch (err) {
  console.error('Could not connect:', err.name);
} finally {
  await client.close();
  console.log('Client closed.');
}
