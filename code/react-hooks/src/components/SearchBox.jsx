// File: src/components/SearchBox.jsx
// useRef gives direct access to the input element, to place the cursor in it.
import { useEffect, useRef } from 'react';

function SearchBox({ query, onQueryChange }) {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus();                  // focus once, after the first render
  }, []);

  return (
    <div className="search">
      <label htmlFor="search">Search students</label>
      <input
        id="search"
        ref={inputRef}
        type="search"
        value={query}
        placeholder="Type a name or city"
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <button type="button" onClick={() => { onQueryChange(''); inputRef.current.focus(); }}>
        Clear
      </button>
    </div>
  );
}

export default SearchBox;
