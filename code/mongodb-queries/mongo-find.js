// File: mongo-find.js
import { students, closeDb } from './db-mongo.js';

const bca6 = await students
  .find({ course: 'BCA', semester: 6 }, { projection: { _id: 0, name: 1 } })
  .sort({ name: 1 })
  .toArray();
console.log('BCA semester 6:', bca6.map((s) => s.name).join(', '));

const count = await students.countDocuments({
  course: { $in: ['B.Sc.', 'B.Com'] }
});
console.log('B.Sc. or B.Com students:', count);

const one = await students.findOne({ rollNo: 'BSC2305' });
console.log('Found:', one?.name, '| Missing:', await students.findOne({
  rollNo: 'XYZ0000' }));
await closeDb();
