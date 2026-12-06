// File: src/components/Layout.jsx
// The shared frame of every page: header, navigation bar, footer.
import { NavLink, Outlet } from 'react-router';

function Layout() {
  // NavLink passes { isActive } so the current link can be styled differently
  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <>
      <header className="header">
        <p className="logo">Student Portal</p>
        <nav aria-label="Main">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/students" className={linkClass}>Students</NavLink>
          <NavLink to="/find" className={linkClass}>Find</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">Single-page application &middot; React Router</footer>
    </>
  );
}

export default Layout;
