import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AdminLayout.css';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>🏋️ Gym Admin</h2>
          <p>{user?.email}</p>
        </div>
        <nav className="sidebar-nav">
          <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>
            📊 Dashboard
          </Link>
          <Link to="/admin/members" className={isActive('/admin/members')}>
            👥 Members
          </Link>
          <Link to="/admin/activities" className={isActive('/admin/activities')}>
            🏃 Activities
          </Link>
          <Link to="/admin/sports" className={isActive('/admin/sports')}>
            ⚽ Sports
          </Link>
          <Link to="/admin/nutrition" className={isActive('/admin/nutrition')}>
            🥗 Nutrition
          </Link>
          <Link to="/admin/subscriptions" className={isActive('/admin/subscriptions')}>
            💳 Subscriptions
          </Link>
        </nav>
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
