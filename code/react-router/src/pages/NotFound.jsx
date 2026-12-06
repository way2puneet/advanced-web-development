// File: src/pages/NotFound.jsx
import { Link, useLocation } from 'react-router';

function NotFound() {
  const location = useLocation();
  return (
    <>
      <h1>Page Not Found</h1>
      <p>The address <code>{location.pathname}</code> does not match any page.</p>
      <Link to="/">Go to the home page</Link>
    </>
  );
}

export default NotFound;
