// File: src/App.jsx
import Header from './components/Header.jsx';
import LoginPanel from './components/LoginPanel.jsx';
import ElectiveList from './components/ElectiveList.jsx';
import ElectiveSummary from './components/ElectiveSummary.jsx';
import { useAuth } from './context/AuthContext.jsx';

function App() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="app">
        {user ? (
          <>
            <ElectiveSummary />
            <ElectiveList />
          </>
        ) : (
          <LoginPanel />
        )}
      </main>
    </>
  );
}

export default App;
