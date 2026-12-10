import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import authService from '../services/authService.js';
import { clearToken, getToken, setToken } from '../utils/auth.js';

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setCurrentToken] = useState(() => getToken());
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearToken();
    setCurrentToken(null);
    setUser(null);
  }, []);

  const applyAuth = useCallback((authData) => {
    setToken(authData.token);
    setCurrentToken(authData.token);
    setUser(authData.user);
    return authData.user;
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authService.login(credentials);
      return applyAuth(data.data);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await authService.register(payload);
      return applyAuth(data.data);
    },
    [applyAuth]
  );

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('bloodlink:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('bloodlink:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    let active = true;
    const savedToken = getToken();

    if (!savedToken) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setCurrentToken(savedToken);
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (active) setUser(data.data.user);
      })
      .catch(() => {
        if (active) logout();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, updateUser }),
    [user, token, loading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
