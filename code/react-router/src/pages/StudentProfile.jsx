// File: src/pages/StudentProfile.jsx
import { useParams, Link, useNavigate } from 'react-router';
import students from '../data/students.js';

function StudentProfile() {
  const { id } = useParams();              // the :id part of /students/:id (a string)
  const navigate = useNavigate();
  const student = students.find((s) => s.id === Number(id));

  if (!student) {
    return (
      <>
        <h1>Student Not Found</h1>
        <p>No student has the ID {id}.</p>
        <Link to="/students">Back to all students</Link>
      </>
    );
  }

  return (
    <>
      <h1>{student.name}</h1>
      <dl className="details">
        <dt>Roll number</dt><dd>{student.rollNo}</dd>
        <dt>Course</dt><dd>{student.course}</dd>
        <dt>Semester</dt><dd>{student.semester}</dd>
        <dt>City</dt><dd>{student.city}</dd>
      </dl>
      <button type="button" onClick={() => navigate(-1)}>Go back</button>
    </>
  );
}

export default StudentProfile;
