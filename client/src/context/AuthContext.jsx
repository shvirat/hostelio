import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe, updateProfile } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('hostelio_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('hostelio_token'));
  const [isLoading, setIsLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('hostelio_token');
      if (storedToken) {
        try {
          const res = await getMe();
          if (res.data?.success && res.data.data?.user) {
            setUser(res.data.data.user);
            localStorage.setItem('hostelio_user', JSON.stringify(res.data.data.user));
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    if (res.data?.success && res.data.data) {
      const { token: newToken, user: newUser } = res.data.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('hostelio_token', newToken);
      localStorage.setItem('hostelio_user', JSON.stringify(newUser));
      return newUser;
    }
    throw new Error(res.data?.message || 'Login failed');
  };

  const register = async (studentData) => {
    const res = await registerUser(studentData);
    if (res.data?.success) {
      // Registration creates a pending account for admin verification
      return res.data;
    }
    throw new Error(res.data?.message || 'Registration failed');
  };

  const updateUser = async (profileData) => {
    const res = await updateProfile(profileData);
    if (res.data?.success && res.data.data?.user) {
      const updated = res.data.data.user;
      setUser(updated);
      localStorage.setItem('hostelio_user', JSON.stringify(updated));
      return updated;
    }
    throw new Error(res.data?.message || 'Profile update failed');
  };

  const setAuthUser = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem('hostelio_user', JSON.stringify(userData));
    } else {
      localStorage.removeItem('hostelio_user');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('hostelio_token');
    localStorage.removeItem('hostelio_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isApproved: user?.status === 'approved' || user?.status === 'Active',
        isPending: user?.status === 'pending',
        role: user?.role || null,
        isLoading,
        login,
        register,
        updateUser,
        setAuthUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
