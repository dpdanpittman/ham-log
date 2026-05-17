import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      // First check if setup is required
      const { setupRequired: needsSetup } = await auth.checkSetup();
      setSetupRequired(needsSetup);

      if (needsSetup) {
        setLoading(false);
        return;
      }

      // Check if we have a token
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Validate token by fetching user
      const userData = await auth.me();
      setUser(userData);
    } catch (error) {
      // Token invalid, clear it
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  }

  async function login(username, password) {
    const response = await auth.login({ username, password });
    localStorage.setItem('token', response.token);
    setUser({
      id: response.userId,
      callsign: response.callsign,
      gridSquare: response.gridSquare,
      isAdmin: response.isAdmin,
    });
    return response;
  }

  async function setup(username, password, callsign, gridSquare) {
    const response = await auth.setup({ username, password, callsign, gridSquare });
    localStorage.setItem('token', response.token);
    setSetupRequired(false);
    const userData = await auth.me();
    setUser(userData);
    return response;
  }

  async function register(inviteCode, username, password, callsign, gridSquare) {
    const response = await auth.register({ inviteCode, username, password, callsign, gridSquare });
    localStorage.setItem('token', response.token);
    const userData = await auth.me();
    setUser(userData);
    return response;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  async function updateProfile(data) {
    await auth.updateProfile(data);
    const userData = await auth.me();
    setUser(userData);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setupRequired,
        login,
        logout,
        setup,
        register,
        updateProfile,
        isAuthenticated: !!user,
        isAdmin: user?.isAdmin || false,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
