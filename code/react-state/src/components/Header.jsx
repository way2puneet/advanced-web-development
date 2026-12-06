// File: src/components/Header.jsx
// Reads the user from Context and the selection count from Redux.
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext.jsx';
import { selectElectives } from '../store/electivesSlice.js';

function Header() {
  const { user, logout } = useAuth();
  const count = useSelector((state) => selectElectives(state).length);

  return (
    <header className="header">
      <p className="logo">Student Portal</p>
      {user ? (
        <div className="user">
          <span>{user.name} ({user.rollNo})</span>
          <span className="badge" aria-label={`${count} electives selected`}>{count}</span>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      ) : (
        <span>Not logged in</span>
      )}
    </header>
  );
}

export default Header;
