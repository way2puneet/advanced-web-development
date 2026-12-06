// File: mongo-delete.js
import { students, closeDb } from './db-mongo.js';

const d1 = await students.deleteOne({ rollNo: 'BCA2303' });
console.log('Deleted BCA2303:', d1.deletedCount);

const d2 = await students.deleteOne({ rollNo: 'BCA9999' });
console.log('Deleted BCA9999:', d2.deletedCount);

const d3 = await students.deleteMany({ course: 'B.Com' });
console.log('Deleted B.Com students:', d3.deletedCount);

console.log('Remaining:', await students.countDocuments());
await closeDb();
