// File: mongo-update.js
import { students, closeDb } from './db-mongo.js';

const r1 = await students.updateOne(
  { rollNo: 'BCA2303' }, { $set: { semester: 5 } });
console.log('updateOne matched:', r1.matchedCount,
  'modified:', r1.modifiedCount);

await students.updateOne({ rollNo: 'BCA2303' },
  { $push: { fees: { amount: 45500, paidOn: new Date('2026-07-15') } } });

const r2 = await students.updateMany(
  { course: 'B.Com' }, { $inc: { semester: 1 } });
console.log('updateMany modified:', r2.modifiedCount);

const rohit = await students.findOne({ rollNo: 'BCA2303' },
  { projection: { _id: 0, semester: 1, fees: 1 } });
console.log('Rohit:', rohit.semester, '| fee payments:', rohit.fees.length);
await closeDb();
