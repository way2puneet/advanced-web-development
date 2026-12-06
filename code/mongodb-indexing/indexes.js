// File: indexes.js
// npm run indexes:create  -> creates the indexes used by the API
// npm run indexes:drop    -> removes them again (only _id remains)
import { students, closeDb } from './db.js';

const action = process.argv[2];

if (action === 'create') {
  // 1. Unique index for searching one student by roll number
  await students.createIndex({ rollNo: 1 }, { unique: true, name: 'rollNo_unique' });
  // 2. Compound index in Equality–Sort–Range order for the search API:
  //    course and city (equality), marks (sort and range)
  await students.createIndex({ course: 1, city: 1, marks: -1 }, { name: 'course_city_marks' });
  console.log('Indexes created.');
} else if (action === 'drop') {
  await students.dropIndexes();            // drops every index except _id
  console.log('All indexes except _id dropped.');
} else {
  console.log('Usage: node indexes.js create | drop');
}

const list = await students.indexes();
console.log('Indexes now:', list.map((i) => i.name).join(', '));
await closeDb();
