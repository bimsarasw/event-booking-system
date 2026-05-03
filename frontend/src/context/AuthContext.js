import React, { createContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api/axiosConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const restoreAuth = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('userToken');
        const savedUser = await AsyncStorage.getItem('userData');
        if (savedToken) {
          setUserToken(savedToken);
          setUser(savedUser ? JSON.parse(savedUser) : null);
        }
      } catch (err) {
        console.warn('Failed to restore auth state', err);
      } finally {
        setIsLoading(false);
      }
    };

    restoreAuth();
  }, []);

  const login = async (credentials) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await API.post('/auth/login', credentials);
      const { token, ...userData } = response.data.data;
      
      if (!token) {
        throw new Error('No token received from server');
      }

      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      setUserToken(token);
      setUser(userData);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (registrationData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await API.post('/auth/register', registrationData);
      const { token, ...userData } = response.data.data;

      if (!token) {
        throw new Error('No token received from server');
      }

      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      setUserToken(token);
      setUser(userData);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      setUserToken(null);
      setUser(null);
      setError(null);
    } catch (err) {
      console.warn('Logout failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  const authContextValue = useMemo(
    () => ({
      user,
      userToken,
      isLoading,
      error,
      login,
      register,
      logout,
      setError,
    }),
    [user, userToken, isLoading, error]
  );

  return <AuthContext.Provider value={authContextValue}>{children}</AuthContext.Provider>;
};
