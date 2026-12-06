// File: src/components/LoginPanel.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPanel() {
  const { login } = useAuth();
  const [name, setName] = useState('Neha Verma');
  const [rollNo, setRollNo] = useState('BCA2306');

  function handleSubmit(event) {
    event.preventDefault();
    if (name.trim() && rollNo.trim()) login(name.trim(), rollNo.trim().toUpperCase());
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Log in to choose electives</h2>
      <label htmlFor="name">Name</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <label htmlFor="roll">Roll number</label>
      <input id="roll" value={rollNo} onChange={(e) => setRollNo(e.target.value)} />
      <button type="submit">Log in</button>
    </form>
  );
}

export default LoginPanel;
