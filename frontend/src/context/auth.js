// context/auth.js
//
// Globaler State: wer ist eingeloggt?
// Beim App-Start einmal /users/me aufrufen, danach überall verfügbar.

import { getCurrentUser, logout as doLogout } from '../api/auth.js';

const { createContext, useContext, useEffect, useState } = React;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  function logout() { doLogout(); }

  return React.createElement(
    AuthContext.Provider,
    { value: { user, loading, logout } },
    children
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
