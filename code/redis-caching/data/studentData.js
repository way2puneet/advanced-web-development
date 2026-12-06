// File: data/studentData.js
// A stand-in for a slow database. Each function waits 800 ms before
// answering, as a heavy query on a busy database server might.
const DELAY_MS = 800;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const students = [
  { rollNo: 'BCA2301', name: 'Aman Sharma', course: 'BCA', semester: 6 },
  { rollNo: 'BCA2302', name: 'Simran Kaur', course: 'BCA', semester: 6 },
  { rollNo: 'BSC2305', name: 'Harpreet Singh', course: 'B.Sc.', semester: 4 },
  { rollNo: 'BCOM2310', name: 'Neha Verma', course: 'B.Com', semester: 2 }
];

export async function getStudents(course) {
  await wait(DELAY_MS);
  return course ? students.filter((s) => s.course === course) : [...students];
}

export async function getStudent(rollNo) {
  await wait(DELAY_MS);
  return students.find((s) => s.rollNo === rollNo) ?? null;
}

export async function addStudent(student) {
  await wait(DELAY_MS);
  students.push(student);
  return student;
}
