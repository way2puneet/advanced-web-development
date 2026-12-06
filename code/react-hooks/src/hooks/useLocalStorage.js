// File: src/hooks/useLocalStorage.js
// A custom hook: works like useState, but also saves the value in localStorage.
import { useState, useEffect } from 'react';

function useLocalStorage(key, initialValue) {
  // Lazy initial state: the function runs only on the first render
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  // Save again whenever the key or the value changes
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
