// File: mongo-insert.js
import { students, closeDb } from './db-mongo.js';

const many = await students.insertMany([
  { rollNo: 'BCA2301', name: 'Aman Sharma', course: 'BCA', semester: 6 },
  { rollNo: 'BCA2302', name: 'Simran Kaur', course: 'BCA', semester: 6 },
  { rollNo: 'BSC2305', name: 'Harpreet Singh', course: 'B.Sc.',
    semester: 4 },
  { rollNo: 'BCOM2310', name: 'Neha Verma', course: 'B.Com', semester: 2 }
]);
console.log('Inserted documents:', many.insertedCount);

const one = await students.insertOne({
  rollNo: 'BCA2303', name: 'Rohit Mehra', course: 'BCA', semester: 6,
  address: { city: 'Jalandhar', state: 'Punjab' },
  createdAt: new Date()
});
console.log('New _id is an ObjectId:', one.insertedId.constructor.name);
console.log('ID as text has', one.insertedId.toHexString().length, 'chars');
await closeDb();
