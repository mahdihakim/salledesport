import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin pages
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageMembers from './pages/admin/ManageMembers';
import ManageActivities from './pages/admin/ManageActivities';
import ManageNutrition from './pages/admin/ManageNutrition';
import MemberDetailView from './pages/admin/MemberDetailView';

// Member pages
import MemberLayout from './components/MemberLayout';
import MemberDashboard from './pages/member/MemberDashboard';
import MemberActivities from './pages/member/MemberActivities';
import MemberNutrition from './pages/member/MemberNutrition';
import MemberProgress from './pages/member/MemberProgress';
import MemberProfile from './pages/member/MemberProfile';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/member/dashboard" />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="members" element={<ManageMembers />} />
            <Route path="members/:id" element={<MemberDetailView />} />
            <Route path="activities" element={<ManageActivities />} />
            <Route path="sports" element={<div style={{padding: '20px'}}><h1>Sports Management - Coming Soon</h1></div>} />
            <Route path="nutrition" element={<ManageNutrition />} />
            <Route path="subscriptions" element={<div style={{padding: '20px'}}><h1>Subscriptions - Coming Soon</h1></div>} />
          </Route>

          {/* Member routes */}
          <Route
            path="/member"
            element={
              <ProtectedRoute>
                <MemberLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<MemberDashboard />} />
            <Route path="activities" element={<MemberActivities />} />
            <Route path="nutrition" element={<MemberNutrition />} />
            <Route path="progress" element={<MemberProgress />} />
            <Route path="profile" element={<MemberProfile />} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
