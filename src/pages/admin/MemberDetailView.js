import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './MemberDetailView.css';

const MemberDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [memberData, setMemberData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchMemberDetails();
  }, [id]);

  const fetchMemberDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/member-details/${id}/complete`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMemberData(response.data);
    } catch (error) {
      console.error('Error fetching member details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading member details...</div>;
  if (!memberData) return <div className="error">Member not found</div>;

  const { member, subscriptions, bookings, nutrition, progress, attendance, payments, statistics } = memberData;

  return (
    <div className="member-detail-view">
      {/* Header */}
      <div className="detail-header">
        <button className="btn-back" onClick={() => navigate('/admin/members')}>
          ← Back to Members
        </button>
        <div className="member-header-info">
          <div className="member-avatar">
            {member.first_name[0]}{member.last_name[0]}
          </div>
          <div>
            <h1>{member.first_name} {member.last_name}</h1>
            <p className="member-meta">
              <span>📧 {member.email}</span>
              <span>📱 {member.phone || 'No phone'}</span>
              <span className={`badge badge-${member.status === 'active' ? 'success' : 'warning'}`}>
                {member.status}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-row">
        <div className="stat-box">
          <h3>{statistics.total_visits}</h3>
          <p>Total Visits</p>
        </div>
        <div className="stat-box">
          <h3>{statistics.visits_last_30_days}</h3>
          <p>Last 30 Days</p>
        </div>
        <div className="stat-box">
          <h3>{bookings.length}</h3>
          <p>Active Bookings</p>
        </div>
        <div className="stat-box">
          <h3>{subscriptions.filter(s => s.status === 'active').length}</h3>
          <p>Active Subscription</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={activeTab === 'overview' ? 'active' : ''} 
          onClick={() => setActiveTab('overview')}
        >
          📋 Overview
        </button>
        <button 
          className={activeTab === 'schedule' ? 'active' : ''} 
          onClick={() => setActiveTab('schedule')}
        >
          📅 Weekly Schedule
        </button>
        <button 
          className={activeTab === 'nutrition' ? 'active' : ''} 
          onClick={() => setActiveTab('nutrition')}
        >
          🥗 Nutrition Plan
        </button>
        <button 
          className={activeTab === 'progress' ? 'active' : ''} 
          onClick={() => setActiveTab('progress')}
        >
          📈 Progress
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''} 
          onClick={() => setActiveTab('history')}
        >
          📜 History
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="info-grid">
              <div className="info-card">
                <h3>Personal Information</h3>
                <div className="info-item">
                  <label>Date of Birth:</label>
                  <span>{member.date_of_birth ? new Date(member.date_of_birth).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Gender:</label>
                  <span>{member.gender || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Address:</label>
                  <span>{member.address || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Emergency Contact:</label>
                  <span>{member.emergency_contact || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Emergency Phone:</label>
                  <span>{member.emergency_phone || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Medical Notes:</label>
                  <span>{member.medical_notes || 'None'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Current Subscription</h3>
                {subscriptions.length > 0 && subscriptions[0].status === 'active' ? (
                  <>
                    <div className="info-item">
                      <label>Plan:</label>
                      <span>{subscriptions[0].plan_name}</span>
                    </div>
                    <div className="info-item">
                      <label>Price:</label>
                      <span>${subscriptions[0].price}</span>
                    </div>
                    <div className="info-item">
                      <label>Start Date:</label>
                      <span>{new Date(subscriptions[0].start_date).toLocaleDateString()}</span>
                    </div>
                    <div className="info-item">
                      <label>End Date:</label>
                      <span>{new Date(subscriptions[0].end_date).toLocaleDateString()}</span>
                    </div>
                    <div className="info-item">
                      <label>Status:</label>
                      <span className="badge badge-success">{subscriptions[0].status}</span>
                    </div>
                  </>
                ) : (
                  <p className="no-data">No active subscription</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="schedule-tab">
            <h3>Weekly Exercise Schedule</h3>
            {bookings.length > 0 ? (
              <div className="schedule-grid">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                  const dayBookings = bookings.filter(b => b.schedule_day === day);
                  return (
                    <div key={day} className="schedule-day">
                      <h4>{day}</h4>
                      {dayBookings.length > 0 ? (
                        dayBookings.map(booking => (
                          <div key={booking.id} className="schedule-item">
                            <div className="time">⏰ {booking.start_time} - {booking.end_time}</div>
                            <div className="activity-name">{booking.activity_title}</div>
                            <div className="sport-name">🏃 {booking.sport_name}</div>
                            <div className="location">📍 {booking.location}</div>
                            <div className="trainer">👤 {booking.trainer_name}</div>
                            <span className={`badge badge-${booking.status === 'confirmed' ? 'success' : 'warning'}`}>
                              {booking.status}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="no-activity">No activities</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="no-data">No activities booked yet</p>
            )}
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div className="nutrition-tab">
            {nutrition.assignment ? (
              <>
                <div className="nutrition-header">
                  <h3>{nutrition.assignment.plan_name}</h3>
                  <p>{nutrition.assignment.plan_description}</p>
                  <div className="nutrition-macros">
                    <div className="macro-box">
                      <span className="macro-value">{nutrition.assignment.daily_calories}</span>
                      <span className="macro-label">Calories</span>
                    </div>
                    <div className="macro-box">
                      <span className="macro-value">{nutrition.assignment.protein_grams}g</span>
                      <span className="macro-label">Protein</span>
                    </div>
                    <div className="macro-box">
                      <span className="macro-value">{nutrition.assignment.carbs_grams}g</span>
                      <span className="macro-label">Carbs</span>
                    </div>
                    <div className="macro-box">
                      <span className="macro-value">{nutrition.assignment.fats_grams}g</span>
                      <span className="macro-label">Fats</span>
                    </div>
                  </div>
                </div>

                <h3>Daily Meals</h3>
                <div className="meals-grid">
                  {['breakfast', 'lunch', 'dinner', 'snack'].map(mealType => {
                    const meals = nutrition.meals.filter(m => m.meal_type === mealType);
                    if (meals.length === 0) return null;
                    return (
                      <div key={mealType} className="meal-section">
                        <h4>{mealType.charAt(0).toUpperCase() + mealType.slice(1)}</h4>
                        {meals.map(meal => (
                          <div key={meal.id} className="meal-item">
                            <h5>{meal.name}</h5>
                            <p>{meal.description}</p>
                            <div className="meal-macros-inline">
                              <span>🔥 {meal.calories} cal</span>
                              <span>🥩 {meal.protein_grams}g protein</span>
                              <span>🍞 {meal.carbs_grams}g carbs</span>
                              <span>🥑 {meal.fats_grams}g fats</span>
                            </div>
                            {meal.ingredients && (
                              <div className="meal-details">
                                <strong>Ingredients:</strong> {meal.ingredients}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="no-data">No nutrition plan assigned</p>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="progress-tab">
            <h3>Progress Tracking</h3>
            {progress.length > 0 ? (
              <div className="progress-list">
                {progress.map((record, index) => (
                  <div key={record.id} className="progress-record">
                    <div className="progress-date">
                      {new Date(record.date).toLocaleDateString()}
                    </div>
                    <div className="progress-metrics">
                      {record.weight_kg && <div><strong>Weight:</strong> {record.weight_kg} kg</div>}
                      {record.bmi && <div><strong>BMI:</strong> {record.bmi}</div>}
                      {record.body_fat_percentage && <div><strong>Body Fat:</strong> {record.body_fat_percentage}%</div>}
                      {record.muscle_mass_kg && <div><strong>Muscle Mass:</strong> {record.muscle_mass_kg} kg</div>}
                    </div>
                    <div className="progress-measurements">
                      {record.chest_cm && <span>Chest: {record.chest_cm}cm</span>}
                      {record.waist_cm && <span>Waist: {record.waist_cm}cm</span>}
                      {record.hips_cm && <span>Hips: {record.hips_cm}cm</span>}
                      {record.arms_cm && <span>Arms: {record.arms_cm}cm</span>}
                      {record.thighs_cm && <span>Thighs: {record.thighs_cm}cm</span>}
                    </div>
                    {record.notes && <div className="progress-notes">{record.notes}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No progress records yet</p>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab">
            <div className="history-section">
              <h3>Recent Attendance</h3>
              {attendance.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Activity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map(record => (
                      <tr key={record.id}>
                        <td>{new Date(record.check_in_time).toLocaleDateString()}</td>
                        <td>{new Date(record.check_in_time).toLocaleTimeString()}</td>
                        <td>{record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString() : 'In gym'}</td>
                        <td>{record.activity_type || 'General'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-data">No attendance records</p>
              )}
            </div>

            <div className="history-section">
              <h3>Payment History</h3>
              {payments.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(payment => (
                      <tr key={payment.id}>
                        <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                        <td>{payment.plan_name || 'N/A'}</td>
                        <td>${payment.amount}</td>
                        <td>{payment.payment_method}</td>
                        <td>
                          <span className={`badge badge-${payment.status === 'completed' ? 'success' : 'warning'}`}>
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-data">No payment records</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberDetailView;
