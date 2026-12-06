// File: src/pages/Students.jsx
import { Link, useSearchParams } from 'react-router';
import students from '../data/students.js';

function Students() {
  // ?course=BCA in the address is read with useSearchParams
  const [searchParams, setSearchParams] = useSearchParams();
  const course = searchParams.get('course') ?? '';
  const list = course ? students.filter((s) => s.course === course) : students;

  return (
    <>
      <h1>All Students</h1>
      <label htmlFor="course">Course </label>
      <select id="course" value={course}
        onChange={(e) => setSearchParams(e.target.value ? { course: e.target.value } : {})}>
        <option value="">All</option>
        <option value="BCA">BCA</option>
        <option value="B.Sc.">B.Sc.</option>
        <option value="B.Com">B.Com</option>
      </select>
      <ul className="list">
        {list.map((s) => (
          <li key={s.id}>
            <Link to={`/students/${s.id}`}>{s.name}</Link> ({s.course})
          </li>
        ))}
      </ul>
    </>
  );
}

export default Students;
