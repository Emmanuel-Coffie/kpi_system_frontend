// src/components/PrivateRoute.js
import React, { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, isAuthenticated, loading, fetchUserData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If not authenticated but we have a token, try to fetch user data
    if (!isAuthenticated && localStorage.getItem('access_token')) {
      fetchUserData();
    }
  }, [isAuthenticated, fetchUserData]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default PrivateRoute;