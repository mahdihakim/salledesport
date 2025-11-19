import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [memberGrowth, setMemberGrowth] = useState([]);
  const [popularActivities, setPopularActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activitiesRes, revenueRes, growthRes, popularRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getRecentActivities(),
        adminAPI.getRevenueChart(),
        adminAPI.getMemberGrowth(),
        adminAPI.getPopularActivities()
      ]);

      setStats(statsRes.data);
      setRecentActivities(activitiesRes.data.activities);
      setRevenueData(revenueRes.data.data);
      setMemberGrowth(growthRes.data.data);
      setPopularActivities(popularRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#4caf50' }}>👥</div>
          <div className="stat-info">
            <h3>{stats?.totalMembers || 0}</h3>
            <p>Total Members</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#2196f3' }}>✅</div>
          <div className="stat-info">
            <h3>{stats?.activeMembers || 0}</h3>
            <p>Active Members</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#ff9800' }}>💰</div>
          <div className="stat-info">
            <h3>${stats?.monthlyRevenue || 0}</h3>
            <p>Monthly Revenue</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#9c27b0' }}>📋</div>
          <div className="stat-info">
            <h3>{stats?.activeSubscriptions || 0}</h3>
            <p>Active Subscriptions</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f44336' }}>🏃</div>
          <div className="stat-info">
            <h3>{stats?.todayAttendance || 0}</h3>
            <p>Today's Attendance</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#00bcd4' }}>📅</div>
          <div className="stat-info">
            <h3>{stats?.todayActivities || 0}</h3>
            <p>Today's Classes</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#8884d8" activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Member Growth</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={memberGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="new_members" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Popular Activities</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={popularActivities}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => entry.name}
                outerRadius={80}
                fill="#8884d8"
                dataKey="bookings"
              >
                {popularActivities.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Recent Activities</h2>
          <div className="activities-list">
            {recentActivities.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-avatar">{activity.first_name[0]}{activity.last_name[0]}</div>
                <div className="activity-details">
                  <strong>{activity.first_name} {activity.last_name}</strong>
                  <p>{activity.activity_type || 'Check-in'}</p>
                  <span className="activity-time">
                    {new Date(activity.check_in_time).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
