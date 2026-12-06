// File: src/pages/Home.jsx
import { Link } from 'react-router';

function Home() {
  return (
    <>
      <h1>Welcome to the Student Portal</h1>
      <p>This page was not downloaded from the server. React Router drew it
        in the browser when the address changed.</p>
      <p><Link to="/students">View all students</Link></p>
    </>
  );
}

export default Home;
