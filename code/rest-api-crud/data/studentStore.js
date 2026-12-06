// File: data/studentStore.js
const students = [
  { id: 1, rollNo: 'BCA2301', name: 'Aman Sharma', course: 'BCA',
    semester: 6, email: 'aman.sharma@example.in' },
  { id: 2, rollNo: 'BCA2302', name: 'Simran Kaur', course: 'BCA',
    semester: 6, email: 'simran.kaur@example.in' },
  { id: 3, rollNo: 'BSC2305', name: 'Harpreet Singh', course: 'B.Sc.',
    semester: 4, email: 'harpreet.singh@example.in' },
  { id: 4, rollNo: 'BCOM2310', name: 'Neha Verma', course: 'B.Com',
    semester: 2, email: 'neha.verma@example.in' }
];
let nextId = 5;

export function findAll(course) {
  return course ? students.filter((s) => s.course === course) : students;
}

export function findById(id) {
  return students.find((s) => s.id === id);
}

export function isRollNoTaken(rollNo, exceptId) {
  return students.some((s) => s.rollNo === rollNo && s.id !== exceptId);
}

export function create(data) {
  const student = { id: nextId++, ...data };
  students.push(student);
  return student;
}

export function update(id, data) {
  return Object.assign(findById(id), data);
}

export function remove(id) {
  students.splice(students.findIndex((s) => s.id === id), 1);
}
