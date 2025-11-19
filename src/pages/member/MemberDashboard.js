import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './MemberDashboard.css';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';

const MemberDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    upcomingActivities: 0,
    completedWorkouts: 0,
    activeDays: 0,
    currentWeight: 0
  });
  const [activities, setActivities] = useState([]);
  const [progress, setProgress] = useState([]);
  const [nutrition, setNutrition] = useState(null);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch member details
      const memberRes = await api.get(`/members/${user.userId}`);
      const memberData = memberRes.data;
      
      // Fetch upcoming bookings
      const bookingsRes = await api.get(`/bookings/member/${user.userId}/upcoming`);
      const upcomingBookings = bookingsRes.data || [];
      
      // Fetch progress data
      const progressRes = await api.get(`/progress/member/${user.userId}`);
      const progressData = progressRes.data || [];
      
      // Fetch today's meals
      const mealsRes = await api.get(`/meals/member/${user.userId}/today`);
      const todayMeals = mealsRes.data.meals || [];
      const todayTotals = mealsRes.data.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 };
      
      // Fetch nutrition plan
      const nutritionRes = await api.get('/nutrition');
      const memberNutrition = nutritionRes.data.find(n => n.member_id === user.userId);
      
      // Calculate active days this week
      const today = new Date();
      const thisWeekProgress = progressData.filter(p => {
        const progressDate = new Date(p.date);
        const diffTime = today - progressDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      });
      
      setStats({
        upcomingActivities: upcomingBookings.length,
        completedWorkouts: progressData.length,
        activeDays: thisWeekProgress.length,
        currentWeight: progressData.length > 0 ? progressData[progressData.length - 1].weight : 0,
        todayCalories: todayTotals.calories,
        todayMeals: todayMeals.length
      });
      
      setActivities(upcomingBookings.slice(0, 5));
      setProgress(progressData.slice(-10)); // Last 10 entries
      setNutrition({
        ...memberNutrition,
        todayCalories: todayTotals.calories,
        todayProtein: todayTotals.protein,
        todayCarbs: todayTotals.carbs,
        todayFats: todayTotals.fats
      });
      setSubscription(memberData.subscription);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  const activityDistribution = [
    { name: 'Cardio', value: 30 },
    { name: 'Strength', value: 45 },
    { name: 'Flexibility', value: 15 },
    { name: 'Recovery', value: 10 }
  ];

  const weeklyActivity = [
    { day: 'Mon', workouts: 2, calories: 450 },
    { day: 'Tue', workouts: 1, calories: 320 },
    { day: 'Wed', workouts: 3, calories: 580 },
    { day: 'Thu', workouts: 2, calories: 410 },
    { day: 'Fri', workouts: 1, calories: 290 },
    { day: 'Sat', workouts: 2, calories: 520 },
    { day: 'Sun', workouts: 1, calories: 180 }
  ];

  if (loading) {
    return (
      <div className="member-dashboard">
        <div className="loading-spinner">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="member-dashboard">
      {/* Welcome Section */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.email?.split('@')[0]}! 💪</h1>
          <p className="dashboard-subtitle">Let's crush your fitness goals today!</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary">Book Activity</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-card-purple">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.upcomingActivities}</h3>
            <p>Upcoming Activities</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-pink">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.completedWorkouts}</h3>
            <p>Completed Workouts</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-orange">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>{stats.activeDays}</h3>
            <p>Active Days This Week</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-green">
          <div className="stat-icon">⚖️</div>
          <div className="stat-content">
            <h3>{stats.currentWeight || '--'} kg</h3>
            <p>Current Weight</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Weekly Activity Chart */}
        <div className="chart-card">
          <h3>📊 Weekly Activity Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="workouts" fill="#8b5cf6" name="Workouts" />
              <Bar dataKey="calories" fill="#ec4899" name="Calories Burned" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Distribution */}
        <div className="chart-card">
          <h3>🎯 Activity Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={activityDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {activityDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Progress Chart */}
        {progress.length > 0 && (
          <div className="chart-card chart-card-full">
            <h3>📈 Weight Progress Tracker</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progress}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  name="Weight (kg)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="content-grid">
        {/* Upcoming Activities */}
        <div className="content-card">
          <div className="content-header">
            <h3>🏋️ Upcoming Bookings</h3>
            <button className="btn-text">View All</button>
          </div>
          <div className="activity-list">
            {activities.length > 0 ? (
              activities.map(booking => (
                <div key={booking.id} className="activity-item">
                  <div className="activity-icon">🎯</div>
                  <div className="activity-details">
                    <h4>{booking.activity_name || 'Activity'}</h4>
                    <p>{booking.sport_name || 'Sport'}</p>
                    <span className="activity-date">
                      {new Date(booking.booking_date).toLocaleDateString()} at {booking.booking_time}
                    </span>
                  </div>
                  <div className="activity-status">
                    <span className={`status-badge ${booking.status}`}>{booking.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No upcoming bookings</p>
                <button className="btn-primary">Book an Activity</button>
              </div>
            )}
          </div>
        </div>

        {/* Nutrition Plan */}
        <div className="content-card">
          <div className="content-header">
            <h3>🥗 Today's Nutrition</h3>
            <button className="btn-text">View Details</button>
          </div>
          {nutrition ? (
            <div className="nutrition-summary">
              <div className="nutrition-progress-bar">
                <div className="progress-label">
                  <span>Calories Today</span>
                  <span>{nutrition.todayCalories || 0} / {nutrition.calories || 2000} kcal</span>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill" 
                    style={{width: `${Math.min(100, ((nutrition.todayCalories || 0) / (nutrition.calories || 2000)) * 100)}%`}}
                  ></div>
                </div>
              </div>
              
              <div className="nutrition-goals">
                <div className="nutrition-goal">
                  <div className="goal-label">Protein</div>
                  <div className="goal-value">{nutrition.todayProtein || 0} / {nutrition.protein || 150}</div>
                  <div className="goal-unit">g</div>
                </div>
                <div className="nutrition-goal">
                  <div className="goal-label">Carbs</div>
                  <div className="goal-value">{nutrition.todayCarbs || 0} / {nutrition.carbs || 200}</div>
                  <div className="goal-unit">g</div>
                </div>
                <div className="nutrition-goal">
                  <div className="goal-label">Fats</div>
                  <div className="goal-value">{nutrition.todayFats || 0} / {nutrition.fats || 60}</div>
                  <div className="goal-unit">g</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>No nutrition plan assigned</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="content-card">
          <div className="content-header">
            <h3>⚡ Quick Actions</h3>
          </div>
          <div className="quick-actions">
            <button 
              className="action-btn action-btn-purple"
              onClick={() => navigate('/member/progress')}
            >
              <span className="action-icon">📝</span>
              <span>Log Workout</span>
            </button>
            <button 
              className="action-btn action-btn-pink"
              onClick={() => navigate('/member/nutrition')}
            >
              <span className="action-icon">🍽️</span>
              <span>Track Meal</span>
            </button>
            <button 
              className="action-btn action-btn-orange"
              onClick={() => navigate('/member/progress')}
            >
              <span className="action-icon">⚖️</span>
              <span>Update Weight</span>
            </button>
            <button 
              className="action-btn action-btn-green"
              onClick={() => navigate('/member/activities')}
            >
              <span className="action-icon">📅</span>
              <span>Book Class</span>
            </button>
          </div>
        </div>

        {/* Subscription Status */}
        <div className="content-card">
          <div className="content-header">
            <h3>💳 Subscription Status</h3>
          </div>
          {subscription ? (
            <div className="subscription-info">
              <div className="subscription-badge subscription-active">Active</div>
              <div className="subscription-details">
                <p><strong>Plan:</strong> Premium Membership</p>
                <p><strong>Valid Until:</strong> {new Date(subscription.end_date).toLocaleDateString()}</p>
                <p><strong>Days Remaining:</strong> {Math.ceil((new Date(subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24))} days</p>
              </div>
              <button className="btn-primary">Renew Plan</button>
            </div>
          ) : (
            <div className="empty-state">
              <p>No active subscription</p>
              <button className="btn-primary">View Plans</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberDashboard;
