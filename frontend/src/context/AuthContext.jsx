import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set API base URL
  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    const storedUser = localStorage.getItem('studyMateUser');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        // Set default auth header
        axios.defaults.headers.common['Authorization'] = `Bearer ${parsedUser.token}`;
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('studyMateUser');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      const userData = response.data.data;
      setUser(userData);
      localStorage.setItem('studyMateUser', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, { name, email, password });
      const userData = response.data.data;
      setUser(userData);
      localStorage.setItem('studyMateUser', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('studyMateUser');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateSettings = async (settings) => {
    try {
      const response = await axios.put(`${API_URL}/auth/settings`, settings);
      if (response.data.success) {
        const updatedUser = { ...user, settings: { ...user.settings, ...settings } };
        setUser(updatedUser);
        localStorage.setItem('studyMateUser', JSON.stringify(updatedUser));
      }
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to update settings' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, updateSettings, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
};
