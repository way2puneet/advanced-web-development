// File: benchmark.js
// Sends the same request five times and prints the time of each one.
// Start the server first (npm start), then run: npm run benchmark
const URL = process.argv[2] ?? 'http://localhost:3000/api/v1/students?course=BCA';

console.log(`Requesting ${URL}\n`);
const times = [];
for (let i = 1; i <= 5; i++) {
  const start = performance.now();
  const response = await fetch(URL);
  await response.json();
  const ms = performance.now() - start;
  times.push(ms);
  console.log(`Request ${i}: ${ms.toFixed(1).padStart(7)} ms   X-Cache: ${response.headers.get('x-cache')}`);
}
const first = times[0];
const rest = times.slice(1).reduce((a, b) => a + b, 0) / (times.length - 1);
console.log(`\nFirst request (from the database): ${first.toFixed(1)} ms`);
console.log(`Average of the cached requests:    ${rest.toFixed(1)} ms`);
console.log(`The cached requests were about ${Math.round(first / rest)} times faster.`);
