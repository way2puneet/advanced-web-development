// File: src/main.jsx
// Two providers wrap the whole application:
//   <Provider>     makes the Redux store available to every component
//   <AuthProvider> makes the logged-in user (Context API) available
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/store.js';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import './App.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Provider>
  </StrictMode>
);
