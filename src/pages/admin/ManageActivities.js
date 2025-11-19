import React, { useState, useEffect } from 'react';
import { sportsAPI, activitiesAPI } from '../../services/api';
import './ManageActivities.css';

const ManageActivities = () => {
  const [activities, setActivities] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [formData, setFormData] = useState({
    sport_id: '',
    title: '',
    description: '',
    trainer_name: '',
    schedule_day: 'Monday',
    start_time: '',
    end_time: '',
    duration_minutes: '',
    max_participants: '',
    location: '',
    status: 'scheduled'
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [activitiesRes, sportsRes] = await Promise.all([
        activitiesAPI.getAll(),
        sportsAPI.getAll()
      ]);
      setActivities(activitiesRes.data.activities);
      setSports(sportsRes.data.sports);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingActivity) {
        await activitiesAPI.update(editingActivity.id, formData);
      } else {
        await activitiesAPI.create(formData);
      }
      setShowForm(false);
      setEditingActivity(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving activity:', error);
      alert('Failed to save activity');
    }
  };

  const handleEdit = (activity) => {
    setEditingActivity(activity);
    setFormData({
      sport_id: activity.sport_id,
      title: activity.title,
      description: activity.description || '',
      trainer_name: activity.trainer_name || '',
      schedule_day: activity.schedule_day,
      start_time: activity.start_time,
      end_time: activity.end_time,
      duration_minutes: activity.duration_minutes,
      max_participants: activity.max_participants,
      location: activity.location || '',
      status: activity.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      try {
        await activitiesAPI.delete(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting activity:', error);
        alert('Failed to delete activity');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      sport_id: '',
      title: '',
      description: '',
      trainer_name: '',
      schedule_day: 'Monday',
      start_time: '',
      end_time: '',
      duration_minutes: '',
      max_participants: '',
      location: '',
      status: 'scheduled'
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="manage-activities">
      <div className="page-header">
        <h1>Manage Activities & Classes</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(true);
            setEditingActivity(null);
            resetForm();
          }}
        >
          + Add Activity
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingActivity ? 'Edit Activity' : 'Add New Activity'}</h2>
              <button onClick={() => setShowForm(false)} className="close-btn">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="activity-form">
              <div className="form-group">
                <label>Sport *</label>
                <select name="sport_id" value={formData.sport_id} onChange={handleChange} required>
                  <option value="">Select Sport</option>
                  {sports.map((sport) => (
                    <option key={sport.id} value={sport.id}>{sport.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Trainer Name</label>
                <input
                  type="text"
                  name="trainer_name"
                  value={formData.trainer_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Day *</label>
                  <select name="schedule_day" value={formData.schedule_day} onChange={handleChange} required>
                    {days.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>End Time *</label>
                  <input
                    type="time"
                    name="end_time"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Duration (minutes) *</label>
                  <input
                    type="number"
                    name="duration_minutes"
                    value={formData.duration_minutes}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Max Participants *</label>
                  <input
                    type="number"
                    name="max_participants"
                    value={formData.max_participants}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="scheduled">Scheduled</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingActivity ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="activities-grid">
        {days.map((day) => {
          const dayActivities = activities.filter((a) => a.schedule_day === day);
          return (
            <div key={day} className="day-section">
              <h2>{day}</h2>
              {dayActivities.length === 0 ? (
                <p className="no-activities">No activities scheduled</p>
              ) : (
                dayActivities.map((activity) => (
                  <div key={activity.id} className="activity-card">
                    <div className="activity-header">
                      <h3>{activity.title}</h3>
                      <span className={`badge badge-${activity.status === 'scheduled' ? 'info' : 'warning'}`}>
                        {activity.status}
                      </span>
                    </div>
                    <p className="activity-sport">🏃 {activity.sport_name}</p>
                    <p className="activity-time">⏰ {activity.start_time} - {activity.end_time}</p>
                    <p className="activity-trainer">👤 {activity.trainer_name || 'No trainer'}</p>
                    <p className="activity-location">📍 {activity.location || 'No location'}</p>
                    <p className="activity-participants">
                      👥 {activity.current_participants} / {activity.max_participants}
                    </p>
                    <div className="activity-actions">
                      <button className="btn btn-sm btn-primary" onClick={() => handleEdit(activity)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(activity.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ManageActivities;
