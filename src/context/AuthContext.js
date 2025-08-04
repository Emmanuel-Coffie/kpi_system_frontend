// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();

  // Clear all authentication data
  const clearAuthData = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  };

  // Handle session expiration
  const handleSessionExpiration = () => {
    clearAuthData();
    setSessionExpired(true);
    setUser(null);
    setIsAuthenticated(false);
    if (window.location.pathname !== '/login') {
      navigate('/login?session_expired=1');
    }
  };

  // Fetch user data
  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('No token');
      
      const response = await axios.get('auth/me/');
      const userData = {
        id: response.data.user.id,
        username: response.data.user.username,
        email: response.data.user.email,
        is_staff: response.data.user.is_staff,
        is_superuser: response.data.user.is_superuser,
        directorates: response.data.directorates || []
      };
      
      setUser(userData);
      setIsAuthenticated(true);
      setSessionExpired(false);
      return true;
    } catch (error) {
      handleSessionExpiration();
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Set up interceptors and initial auth check
  useEffect(() => {
    // Response interceptor
    const interceptor = axios.interceptors.response.use(
      response => response,
      async error => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          if (originalRequest.url.includes('auth/token/refresh/')) {
            handleSessionExpiration();
            return Promise.reject(error);
          }
          
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) throw new Error('No refresh token');
            
            const response = await axios.post('auth/token/refresh/', {
              refresh: refreshToken
            });
            
            localStorage.setItem('access_token', response.data.access);
            originalRequest.headers['Authorization'] = `Bearer ${response.data.access}`;
            return axios(originalRequest);
          } catch (err) {
            handleSessionExpiration();
            return Promise.reject(error);
          }
        }
        
        return Promise.reject(error);
      }
    );

    // Initial auth check
    const checkAuth = async () => {
      await fetchUserData();
    };
    
    checkAuth();

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

const login = async (credentials) => {
  try {
    const response = await axios.post('auth/login/', credentials);
    
    if (response.data.requires_2fa) {
      // Return the temporary tokens and 2FA flag to the login component
      return {
        requires2fa: true,
        tempAccess: response.data.temp_access,
        tempRefresh: response.data.temp_refresh,
        username: credentials.username,
        user: response.data.user
      };
    }
    
    // Normal login flow
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    await fetchUserData();
    return response.data.user;
  } catch (error) {
    throw error;
  }
};

const verify2fa = async (code, tempAccess, tempRefresh) => {
  try {
    const response = await axios.post('auth/2fa/verify/', {
      code,
      temp_access: tempAccess,
      temp_refresh: tempRefresh
    });
    
    // Store final tokens
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    
    await fetchUserData();
    return response.data.user;
  } catch (error) {
    throw error;
  }
};

const send2faCode = async (tempAccess) => {
  try {
    // Use the temp access token to authenticate the request
    const response = await axios.post('auth/2fa/send-code/', {}, {
      headers: {
        'Authorization': `Bearer ${tempAccess}`
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

  // Logout function
  const logout = () => {
    clearAuthData();
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login');
  };

return (
  <AuthContext.Provider value={{
    user,
    isAuthenticated,
    loading,
    sessionExpired,
    login,
    logout,
    fetchUserData,
    verify2fa  
  }}>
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