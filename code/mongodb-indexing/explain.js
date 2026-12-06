// File: explain.js
// Runs the same query four times with different indexes and prints what
// MongoDB's query planner did, using explain('executionStats').
import { students, closeDb } from './db.js';

const filter = { course: 'BCA', city: 'Ludhiana', marks: { $gte: 80 } };
const sort = { marks: -1 };
const LIMIT = 20;

// Finds the name of the main stage (COLLSCAN, IXSCAN, ...) in the winning plan
function stages(plan) {
  const names = [];
  for (let p = plan; p; p = p.inputStage) names.push(p.stage);
  return names.reverse().join(' -> ');
}

async function run(label, projection) {
  const cursor = students.find(filter, { projection }).sort(sort).limit(LIMIT);
  const exp = await cursor.explain('executionStats');
  const s = exp.executionStats;
  const row = {
    step: label,
    plan: stages(exp.queryPlanner.winningPlan.queryPlan ?? exp.queryPlanner.winningPlan),
    returned: s.nReturned,
    keysExamined: s.totalKeysExamined,
    docsExamined: s.totalDocsExamined,
    timeMs: s.executionTimeMillis
  };
  console.log(`\n${label}`);
  console.log(`  Plan stages     : ${row.plan}`);
  console.log(`  Documents found : ${row.returned}`);
  console.log(`  Keys examined   : ${row.keysExamined}`);
  console.log(`  Docs examined   : ${row.docsExamined}`);
  console.log(`  Time (ms)       : ${row.timeMs}`);
  return row;
}

console.log('Query: find', JSON.stringify(filter), '.sort', JSON.stringify(sort), `.limit(${LIMIT})`);
console.log('Documents in collection:', (await students.countDocuments()).toLocaleString('en-IN'));

await students.dropIndexes();
const results = [];
results.push(await run('A. No index (collection scan)'));

await students.createIndex({ city: 1 }, { name: 'city_1' });
results.push(await run('B. Single-field index on city'));

await students.createIndex({ course: 1, city: 1, marks: -1 }, { name: 'course_city_marks' });
results.push(await run('C. Compound index { course, city, marks }'));

// Only fields stored in the index are requested -> a covered query
results.push(await run('D. Compound index + projection (covered query)',
  { _id: 0, course: 1, city: 1, marks: 1 }));

await students.dropIndex('city_1');           // keep only the useful index
console.log('\nSummary');
console.table(results.map(({ step, returned, keysExamined, docsExamined, timeMs }) =>
  ({ step: step.slice(0, 2), returned, keysExamined, docsExamined, timeMs })));
await closeDb();
