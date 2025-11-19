import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MemberActivities.css';

const MemberActivities = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [selectedSport, setSelectedSport] = useState('all');
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all activities
      const activitiesRes = await api.get('/activities');
      setActivities(activitiesRes.data);
      
      // Fetch all sports
      const sportsRes = await api.get('/sports');
      setSports(sportsRes.data);
      
      // Fetch member's bookings
      const bookingsRes = await api.get(`/bookings/member/${user.userId}/upcoming`);
      setMyBookings(bookingsRes.data || []);
      
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookActivity = async (activityId) => {
    try {
      // Get tomorrow's date and a default time
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const bookingDate = tomorrow.toISOString().split('T')[0];
      
      await api.post('/bookings', {
        member_id: user.userId,
        activity_id: activityId,
        booking_date: bookingDate,
        booking_time: '09:00'
      });
      
      alert('Activity booked successfully for tomorrow at 9:00 AM!');
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error booking activity:', error);
      alert(error.response?.data?.error || 'Failed to book activity');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }
    
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      alert('Booking cancelled successfully!');
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking');
    }
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSport = selectedSport === 'all' || activity.sport_id === parseInt(selectedSport);
    const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSport && matchesSearch;
  });

  if (loading) {
    return <div className="loading-spinner">Loading activities...</div>;
  }

  return (
    <div className="member-activities">
      <div className="activities-header">
        <h1>🏋️ Activities & Workouts</h1>
        <p>Browse and book your favorite fitness activities</p>
      </div>

      {/* My Bookings Section */}
      <div className="my-bookings-section">
        <h2>📅 My Upcoming Bookings</h2>
        <div className="bookings-grid">
          {myBookings.length > 0 ? (
            myBookings.map(booking => {
              const activity = activities.find(a => a.id === booking.activity_id);
              return (
                <div key={booking.id} className="booking-card">
                  <div className="booking-status booking-confirmed">
                    {booking.status}
                  </div>
                  <h3>{booking.activity_name || activity?.name}</h3>
                  <div className="booking-info">
                    <div className="booking-detail">
                      <span className="icon">📅</span>
                      <span>{new Date(booking.booking_date).toLocaleDateString()}</span>
                    </div>
                    <div className="booking-detail">
                      <span className="icon">⏰</span>
                      <span>{booking.booking_time}</span>
                    </div>
                    <div className="booking-detail">
                      <span className="icon">⏱️</span>
                      <span>{booking.duration || activity?.duration} min</span>
                    </div>
                  </div>
                  <button 
                    className="btn-cancel"
                    onClick={() => handleCancelBooking(booking.id)}
                  >
                    Cancel Booking
                  </button>
                </div>
              );
            })
          ) : (
            <div className="empty-bookings">
              <p>No upcoming bookings</p>
              <p className="empty-subtitle">Book an activity below to get started!</p>
            </div>
          )}
        </div>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search activities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="sport-filters">
          <button
            className={`filter-btn ${selectedSport === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSport('all')}
          >
            All Sports
          </button>
          {sports.map(sport => (
            <button
              key={sport.id}
              className={`filter-btn ${selectedSport === sport.id.toString() ? 'active' : ''}`}
              onClick={() => setSelectedSport(sport.id.toString())}
            >
              {sport.name}
            </button>
          ))}
        </div>
      </div>

      {/* Activities Grid */}
      <div className="activities-grid">
        {filteredActivities.length > 0 ? (
          filteredActivities.map(activity => (
            <div key={activity.id} className="activity-card">
              <div className="activity-card-header">
                <span className="activity-sport-badge">
                  {sports.find(s => s.id === activity.sport_id)?.name || 'Sport'}
                </span>
                <span className="activity-duration">{activity.duration} min</span>
              </div>
              
              <div className="activity-card-body">
                <h3>{activity.name}</h3>
                <p>{activity.description}</p>
                
                <div className="activity-details-grid">
                  <div className="detail-item">
                    <span className="detail-icon">🔥</span>
                    <span className="detail-text">High Intensity</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">👥</span>
                    <span className="detail-text">15 spots left</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">📍</span>
                    <span className="detail-text">Main Studio</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">⭐</span>
                    <span className="detail-text">4.8/5 Rating</span>
                  </div>
                </div>
              </div>
              
              <div className="activity-card-footer">
                <button
                  className="btn-book"
                  onClick={() => handleBookActivity(activity.id)}
                >
                  Book Now
                </button>
                <button className="btn-details">
                  View Details
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-activities">
            <p>No activities found</p>
            <p className="empty-subtitle">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Exercise Library Section */}
      <div className="exercise-library-section">
        <h2>💪 Exercise Library</h2>
        <div className="exercise-categories">
          <div className="category-card">
            <div className="category-icon">💪</div>
            <h3>Strength Training</h3>
            <p>45 exercises</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🏃</div>
            <h3>Cardio</h3>
            <p>32 exercises</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🧘</div>
            <h3>Flexibility</h3>
            <p>28 exercises</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🥊</div>
            <h3>Combat Sports</h3>
            <p>18 exercises</p>
          </div>
        </div>
      </div>

      {/* Weekly Schedule */}
      <div className="weekly-schedule-section">
        <h2>📅 This Week's Schedule</h2>
        <div className="schedule-grid">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => (
            <div key={day} className="day-schedule">
              <div className="day-header">
                <h3>{day}</h3>
                <span className="day-date">{new Date(Date.now() + index * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <div className="day-classes">
                <div className="class-slot">
                  <span className="slot-time">09:00</span>
                  <span className="slot-name">Yoga Flow</span>
                  <span className="slot-spots">12 spots</span>
                </div>
                <div className="class-slot">
                  <span className="slot-time">14:00</span>
                  <span className="slot-name">HIIT Training</span>
                  <span className="slot-spots">8 spots</span>
                </div>
                <div className="class-slot">
                  <span className="slot-time">18:00</span>
                  <span className="slot-name">CrossFit</span>
                  <span className="slot-spots">15 spots</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workout Tips */}
      <div className="tips-section">
        <h2>💡 Workout Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-icon">⏰</div>
            <h4>Best Time to Workout</h4>
            <p>Morning workouts boost metabolism for the entire day</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">💧</div>
            <h4>Stay Hydrated</h4>
            <p>Drink water before, during, and after your workout</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🎯</div>
            <h4>Set Clear Goals</h4>
            <p>Define what you want to achieve and track your progress</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🔥</div>
            <h4>Warm Up Properly</h4>
            <p>5-10 minutes of warm-up prevents injuries</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberActivities;
