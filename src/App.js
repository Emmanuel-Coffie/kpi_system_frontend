// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import DirectorateDashboard from './components/DirectorDashboard1';
import PrivateRoute from './components/PrivateRoute';
import InitiativesDashboard from './components/InitiativesDashboard';
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.is_superuser ? children : <Navigate to="/dashboard" />;
};

const DirectorateRoute = ({ children }) => {
  const { user } = useAuth();
  return user && !user.is_superuser && user.directorates?.length ? children : <Navigate to="/admin/dashboard" />;
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/dashboard" element={
            <PrivateRoute>
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            </PrivateRoute>
          } />
          <Route path="/initiatives" element={
  <PrivateRoute>
    <DirectorateRoute>
      <InitiativesDashboard />
    </DirectorateRoute>
  </PrivateRoute>
} />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <DirectorateRoute>
                <DirectorateDashboard />
              </DirectorateRoute>
            </PrivateRoute>
          } />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;