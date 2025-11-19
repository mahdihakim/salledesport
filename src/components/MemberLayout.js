import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MemberLayout.css';

const MemberLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { path: '/member/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/member/activities', icon: '🏋️', label: 'Activities' },
    { path: '/member/nutrition', icon: '🥗', label: 'Nutrition' },
    { path: '/member/progress', icon: '📊', label: 'Progress' },
    { path: '/member/profile', icon: '⚙️', label: 'Profile' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="member-layout">
      {/* Sidebar */}
      <aside className={`member-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">💪</span>
            {sidebarOpen && <span className="logo-text">FitZone</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '«' : '»'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`member-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {/* Top Header */}
        <header className="member-header">
          <div className="header-left">
            <button 
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
            <h2>Welcome, {user?.email?.split('@')[0]} 👋</h2>
          </div>
          <div className="header-right">
            <div className="header-notifications">
              <button className="notification-btn">
                🔔
                <span className="notification-badge">3</span>
              </button>
            </div>
            <div className="header-user">
              <div className="user-avatar">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.email?.split('@')[0]}</span>
                <span className="user-role">Member</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="member-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MemberLayout;
