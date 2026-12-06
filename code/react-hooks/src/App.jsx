// File: src/App.jsx
// The root component: holds the state and passes it to child components as props.
import { useState, useEffect } from 'react';
import students from './data/students.js';
import useLocalStorage from './hooks/useLocalStorage.js';
import Clock from './components/Clock.jsx';
import SearchBox from './components/SearchBox.jsx';
import AttendanceSheet from './components/AttendanceSheet.jsx';
import StudentCard from './components/StudentCard.jsx';

function App() {
  const [query, setQuery] = useState('');                         // useState
  const [present, setPresent] = useLocalStorage('present', []);   // custom hook

  // useEffect: keep the browser tab title in step with the attendance count
  useEffect(() => {
    document.title = `Present: ${present.length}/${students.length}`;
  }, [present]);

  function toggle(rollNo) {
    // Functional update: the new list is calculated from the latest list
    setPresent((list) => list.includes(rollNo)
      ? list.filter((r) => r !== rollNo)
      : [...list, rollNo]);
  }

  const text = query.trim().toLowerCase();
  const visible = students.filter((s) =>
    s.name.toLowerCase().includes(text) || s.city.toLowerCase().includes(text));

  return (
    <main className="app">
      <header className="app-header">
        <h1>Student Dashboard</h1>
        <Clock />
      </header>

      <AttendanceSheet students={students} present={present} onToggle={toggle} />
      <p className="summary">Present: {present.length} of {students.length}</p>

      <SearchBox query={query} onQueryChange={setQuery} />

      <section className="cards" aria-label="Students">
        {visible.length === 0 && <p>No student matches "{query}".</p>}
        {visible.map((s) => (
          <StudentCard key={s.rollNo} {...s} present={present.includes(s.rollNo)} />
        ))}
      </section>
    </main>
  );
}

export default App;
