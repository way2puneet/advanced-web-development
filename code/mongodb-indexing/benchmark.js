// File: benchmark.js
// Calls the search API 50 times and reports the average response time.
// Run it once with no indexes and once after "npm run indexes:create".
const BASE = process.argv[2] ?? 'http://localhost:3000';
const RUNS = 50;
const paths = [
  '/api/v1/students/search?course=BCA&city=Ludhiana&minMarks=80&limit=20',
  '/api/v1/students/S123456'
];

for (const path of paths) {
  await fetch(BASE + path);                        // warm-up request, not counted
  const times = [];
  for (let i = 0; i < RUNS; i++) {
    const start = performance.now();
    const response = await fetch(BASE + path);
    await response.json();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / RUNS;
  console.log(path);
  console.log(`  average ${avg.toFixed(1)} ms | fastest ${times[0].toFixed(1)} ms | ` +
    `slowest ${times[RUNS - 1].toFixed(1)} ms (${RUNS} requests)`);
}
