// File: src/context/AuthContext.jsx
// PART A – Context API: shares the logged-in student with every component.
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (name, rollNo) => setUser({ name, rollNo });
  const logout = () => setUser(null);

  // React 19: the context object itself is used as the provider
  return (
    <AuthContext value={{ user, login, logout }}>
      {children}
    </AuthContext>
  );
}

// A custom hook, so components need not import useContext and AuthContext
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return auth;
}
