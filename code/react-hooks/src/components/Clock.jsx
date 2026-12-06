// File: src/components/Clock.jsx
// useEffect with a cleanup function: the timer is stopped when the clock is removed.
import { useState, useEffect } from 'react';

function Clock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);      // cleanup
  }, []);                                      // [] = run once after the first render

  return (
    <p className="clock">
      Time: {time.toLocaleTimeString('en-IN')}
    </p>
  );
}

export default Clock;
