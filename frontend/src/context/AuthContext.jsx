import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up axios base URL and interceptors
  useEffect(() => {
    // Use explicit API base URL if provided, otherwise rely on Vite proxy
    axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || '';
    
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      // Clear invalid token
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Attempting login...');
      const response = await axios.post('/api/auth/login', { 
        email, 
        password 
      });
      
      const { token, user } = response.data;
      
      // Store token and set auth header
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Set user state
      setUser(user);
      
      console.log('Login successful:', user.email);
      return { success: true };
      
    } catch (error) {
      console.error('Login error:', error);
      
      let message = 'Login failed';
      if (error.response) {
        // Server responded with error status
        message = error.response.data.message || message;
      } else if (error.request) {
        // Request was made but no response received
        message = 'Cannot connect to server. Please check if backend is running.';
      }
      
      return { 
        success: false, 
        message 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log('Attempting registration...');
      const response = await axios.post('/api/auth/register', { 
        name, 
        email, 
        password 
      });
      
      const { token, user } = response.data;
      
      // Store token and set auth header
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Set user state
      setUser(user);
      
      console.log('Registration successful:', user.email);
      return { success: true };
      
    } catch (error) {
      console.error('Registration error:', error);
      
      let message = 'Registration failed';
      if (error.response) {
        // Server responded with error status
        message = error.response.data.message || message;
      } else if (error.request) {
        // Request was made but no response received
        message = 'Cannot connect to server. Please check if backend is running.';
      }
      
      return { 
        success: false, 
        message 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/users/profile', profileData);
      setUser(response.data);
      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Profile update failed' 
      };
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};