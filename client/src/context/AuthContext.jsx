import React, { createContext, useContext, useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import authService from '../services/authService';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is logged in on mount and when window regains focus
  useEffect(() => {
    checkAuth();

    // Re-check authentication when user returns to the app
    const handleFocus = () => {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (token && !user) {
        checkAuth();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) {
        setLoading(false);
        setIsAuthenticated(false);
        return;
      }

      // Try to get user from localStorage first for faster UI
      const cachedUser = localStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (cachedUser) {
        try {
          setUser(JSON.parse(cachedUser));
          setIsAuthenticated(true);
        } catch (e) {
          console.error('Failed to parse cached user data');
        }
      }

      // Verify token is still valid with server
      const response = await authService.getMe();
      setUser(response.data);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
      setIsAuthenticated(true);
    } catch (error) {
      // Token invalid or expired
      console.log('Auth check failed:', error.message);
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_DATA);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      console.log('AuthContext: Login started');
      const response = await authService.login(credentials);
      const { user: userData, token } = response.data;

      console.log('AuthContext: Login response received', { user: userData, hasToken: !!token });
      
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);

      console.log('AuthContext: State updated, isAuthenticated=true');
      
      toast.success(`Welcome back, ${userData.name}!`);
      return { success: true, user: userData };
    } catch (error) {
      console.error('AuthContext: Login failed', error);
      toast.error(error.message || 'Login failed');
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      console.log('AuthContext: Register started');
      const response = await authService.register(userData);
      const { user: newUser, token } = response.data;

      console.log('AuthContext: Register response received', { user: newUser, hasToken: !!token });
      
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(newUser));

      setUser(newUser);
      setIsAuthenticated(true);

      console.log('AuthContext: State updated, isAuthenticated=true');
      
      toast.success(`Welcome, ${newUser.name}!`);
      return { success: true, user: newUser };
    } catch (error) {
      console.error('AuthContext: Register failed', error);
      toast.error(error.message || 'Registration failed');
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_DATA);
      setUser(null);
      setIsAuthenticated(false);
      toast.info('Logged out successfully');
    }
  };

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
