// File: seed.js
// Fills the students collection with 200,000 documents, so that the
// difference between a collection scan and an index scan can be measured.
import { students, closeDb } from './db.js';

const TOTAL = 200_000;
const BATCH = 10_000;

const firstNames = ['Aman', 'Simran', 'Harpreet', 'Neha', 'Rohit', 'Priya', 'Gurpreet',
  'Manpreet', 'Ankit', 'Kiran', 'Jaspreet', 'Rahul', 'Pooja', 'Arjun', 'Navneet'];
const lastNames = ['Sharma', 'Verma', 'Mehra', 'Nair', 'Gill', 'Bansal', 'Sidhu', 'Grewal',
  'Gupta', 'Sandhu', 'Arora', 'Malhotra'];
const courses = ['BCA', 'B.Sc.', 'B.Com', 'BBA', 'B.A.'];
const cities = ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali',
  'Hoshiarpur', 'Moga', 'Pathankot', 'Kapurthala'];

// A small "seeded" random-number generator: every run creates the same data,
// so your results can be compared with the ones on the website.
let seed = 2027;
function random() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const pick = (list) => list[Math.floor(random() * list.length)];

await students.drop().catch(() => {});        // start from an empty collection
console.log(`Inserting ${TOTAL.toLocaleString('en-IN')} students...`);
const start = Date.now();

for (let done = 0; done < TOTAL; done += BATCH) {
  const batch = [];
  for (let i = done; i < done + BATCH; i++) {
    const course = pick(courses);
    batch.push({
      rollNo: `S${String(i + 1).padStart(6, '0')}`,
      name: `${pick(firstNames)} ${pick(lastNames)}`,
      course,
      city: pick(cities),
      semester: 1 + Math.floor(random() * 6),
      marks: Math.floor(random() * 101),          // 0 to 100
      feePaid: random() < 0.8,
      admittedOn: new Date(Date.UTC(2021 + Math.floor(random() * 5), Math.floor(random() * 12), 1))
    });
  }
  await students.insertMany(batch, { ordered: false });
  process.stdout.write(`  ${(done + BATCH).toLocaleString('en-IN')} inserted\r`);
}

console.log(`\nDone in ${((Date.now() - start) / 1000).toFixed(1)} s.`);
console.log('Documents:', (await students.countDocuments()).toLocaleString('en-IN'));
await closeDb();
