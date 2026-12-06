// File: src/pages/FindStudent.jsx
// Programmatic navigation: after the form is submitted, go to the profile page.
import { useState } from 'react';
import { useNavigate } from 'react-router';
import students from '../data/students.js';

function FindStudent() {
  const [rollNo, setRollNo] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const student = students.find((s) => s.rollNo === rollNo.trim().toUpperCase());
    if (student) {
      navigate(`/students/${student.id}`);
    } else {
      setMessage(`No student has the roll number ${rollNo}.`);
    }
  }

  return (
    <>
      <h1>Find a Student</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="roll">Roll number</label>
        <input id="roll" value={rollNo} placeholder="BCA2302"
          onChange={(e) => setRollNo(e.target.value)} required />
        <button type="submit">Find</button>
      </form>
      {message && <p role="alert" className="error">{message}</p>}
    </>
  );
}

export default FindStudent;
