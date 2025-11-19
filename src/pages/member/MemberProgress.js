import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './MemberProgress.css';

const MemberProgress = () => {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState([]);
  const [measurements, setMeasurements] = useState({
    weight: '',
    bodyFat: '',
    chest: '',
    waist: '',
    hips: '',
    arms: '',
    thighs: ''
  });
  const [photos, setPhotos] = useState([]);
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('weight');

  useEffect(() => {
    fetchProgressData();
  }, []);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      
      // Fetch progress data
      const progressRes = await api.get(`/progress/member/${user.userId}`);
      setProgressData(progressRes.data || []);
      
      // Mock progress photos
      setPhotos([
        { id: 1, date: '2025-11-01', url: '📷', type: 'front' },
        { id: 2, date: '2025-11-01', url: '📷', type: 'side' },
        { id: 3, date: '2025-11-15', url: '📷', type: 'front' }
      ]);
      
    } catch (error) {
      console.error('Error fetching progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProgress = async () => {
    try {
      const newEntry = {
        member_id: user.userId,
        date: new Date().toISOString().split('T')[0],
        weight: parseFloat(measurements.weight) || null,
        body_fat: parseFloat(measurements.bodyFat) || null,
        chest: parseFloat(measurements.chest) || null,
        waist: parseFloat(measurements.waist) || null,
        hips: parseFloat(measurements.hips) || null,
        arms: parseFloat(measurements.arms) || null,
        thighs: parseFloat(measurements.thighs) || null
      };
      
      await api.post('/progress', newEntry);
      
      setMeasurements({
        weight: '',
        bodyFat: '',
        chest: '',
        waist: '',
        hips: '',
        arms: '',
        thighs: ''
      });
      
      setShowAddEntry(false);
      fetchProgressData();
      
      alert('Progress entry added successfully!');
    } catch (error) {
      console.error('Error adding progress:', error);
      alert('Failed to add progress entry');
    }
  };

  const getLatestValue = (field) => {
    if (progressData.length === 0) return '--';
    const latest = progressData[progressData.length - 1];
    return latest[field] || '--';
  };

  const getChange = (field) => {
    if (progressData.length < 2) return { value: 0, percent: 0 };
    const latest = progressData[progressData.length - 1];
    const previous = progressData[progressData.length - 2];
    
    if (!latest[field] || !previous[field]) return { value: 0, percent: 0 };
    
    const change = latest[field] - previous[field];
    const percent = ((change / previous[field]) * 100).toFixed(1);
    
    return { value: change.toFixed(1), percent };
  };

  const weightChange = getChange('weight');
  const bodyFatChange = getChange('body_fat');

  if (loading) {
    return <div className="loading-spinner">Loading progress data...</div>;
  }

  return (
    <div className="member-progress">
      <div className="progress-header">
        <div>
          <h1>📊 My Progress</h1>
          <p>Track your fitness journey and see your transformation</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddEntry(true)}>
          + Add Entry
        </button>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-box weight-box">
          <div className="stat-icon">⚖️</div>
          <div className="stat-content">
            <h3>Current Weight</h3>
            <div className="stat-value">{getLatestValue('weight')} kg</div>
            <div className={`stat-change ${weightChange.value < 0 ? 'positive' : 'negative'}`}>
              {weightChange.value > 0 ? '+' : ''}{weightChange.value} kg ({weightChange.percent}%)
            </div>
          </div>
        </div>

        <div className="stat-box bodyfat-box">
          <div className="stat-icon">📉</div>
          <div className="stat-content">
            <h3>Body Fat</h3>
            <div className="stat-value">{getLatestValue('body_fat')}%</div>
            <div className={`stat-change ${bodyFatChange.value < 0 ? 'positive' : 'negative'}`}>
              {bodyFatChange.value > 0 ? '+' : ''}{bodyFatChange.value}% ({bodyFatChange.percent}%)
            </div>
          </div>
        </div>

        <div className="stat-box entries-box">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>Total Entries</h3>
            <div className="stat-value">{progressData.length}</div>
            <div className="stat-change neutral">Keep tracking!</div>
          </div>
        </div>

        <div className="stat-box streak-box">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>Tracking Streak</h3>
            <div className="stat-value">12 days</div>
            <div className="stat-change positive">+2 from last week</div>
          </div>
        </div>
      </div>

      {/* Charts Tabs */}
      <div className="charts-section">
        <div className="chart-tabs">
          <button 
            className={`tab-btn ${activeTab === 'weight' ? 'active' : ''}`}
            onClick={() => setActiveTab('weight')}
          >
            Weight
          </button>
          <button 
            className={`tab-btn ${activeTab === 'bodyFat' ? 'active' : ''}`}
            onClick={() => setActiveTab('bodyFat')}
          >
            Body Fat
          </button>
          <button 
            className={`tab-btn ${activeTab === 'measurements' ? 'active' : ''}`}
            onClick={() => setActiveTab('measurements')}
          >
            Measurements
          </button>
        </div>

        <div className="chart-container">
          {activeTab === 'weight' && progressData.length > 0 && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={progressData}>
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
                  strokeWidth={3}
                  name="Weight (kg)"
                  dot={{ fill: '#8b5cf6', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'bodyFat' && progressData.length > 0 && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={progressData}>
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
                  dataKey="body_fat" 
                  stroke="#ec4899" 
                  strokeWidth={3}
                  name="Body Fat (%)"
                  dot={{ fill: '#ec4899', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'measurements' && progressData.length > 0 && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="chest" stroke="#8b5cf6" name="Chest (cm)" />
                <Line type="monotone" dataKey="waist" stroke="#ec4899" name="Waist (cm)" />
                <Line type="monotone" dataKey="hips" stroke="#f59e0b" name="Hips (cm)" />
                <Line type="monotone" dataKey="arms" stroke="#10b981" name="Arms (cm)" />
                <Line type="monotone" dataKey="thighs" stroke="#3b82f6" name="Thighs (cm)" />
              </LineChart>
            </ResponsiveContainer>
          )}

          {progressData.length === 0 && (
            <div className="no-data">
              <p>No progress data yet</p>
              <p className="no-data-subtitle">Start tracking your progress by adding your first entry!</p>
              <button className="btn-primary" onClick={() => setShowAddEntry(true)}>
                Add First Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Latest Measurements */}
      <div className="measurements-section">
        <h2>📏 Latest Measurements</h2>
        <div className="measurements-grid">
          <div className="measurement-card">
            <div className="measurement-icon">💪</div>
            <h4>Chest</h4>
            <div className="measurement-value">{getLatestValue('chest')} cm</div>
          </div>
          <div className="measurement-card">
            <div className="measurement-icon">⭕</div>
            <h4>Waist</h4>
            <div className="measurement-value">{getLatestValue('waist')} cm</div>
          </div>
          <div className="measurement-card">
            <div className="measurement-icon">🍑</div>
            <h4>Hips</h4>
            <div className="measurement-value">{getLatestValue('hips')} cm</div>
          </div>
          <div className="measurement-card">
            <div className="measurement-icon">💪</div>
            <h4>Arms</h4>
            <div className="measurement-value">{getLatestValue('arms')} cm</div>
          </div>
          <div className="measurement-card">
            <div className="measurement-icon">🦵</div>
            <h4>Thighs</h4>
            <div className="measurement-value">{getLatestValue('thighs')} cm</div>
          </div>
        </div>
      </div>

      {/* Progress Photos */}
      <div className="photos-section">
        <h2>📸 Progress Photos</h2>
        <div className="photos-grid">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card">
              <div className="photo-placeholder">{photo.url}</div>
              <div className="photo-info">
                <span className="photo-date">{new Date(photo.date).toLocaleDateString()}</span>
                <span className="photo-type">{photo.type}</span>
              </div>
            </div>
          ))}
          <div className="photo-card add-photo-card">
            <div className="add-photo-btn">
              <span className="add-icon">+</span>
              <span>Add Photo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Records */}
      <div className="personal-records-section">
        <h2>🏆 Personal Records</h2>
        <div className="records-grid">
          <div className="record-card">
            <div className="record-icon">🏋️</div>
            <h4>Bench Press</h4>
            <div className="record-value">85 kg</div>
            <span className="record-date">Set on Jan 15, 2025</span>
          </div>
          <div className="record-card">
            <div className="record-icon">💪</div>
            <h4>Squat</h4>
            <div className="record-value">120 kg</div>
            <span className="record-date">Set on Jan 10, 2025</span>
          </div>
          <div className="record-card">
            <div className="record-icon">🏃</div>
            <h4>5K Run</h4>
            <div className="record-value">24:30 min</div>
            <span className="record-date">Set on Jan 5, 2025</span>
          </div>
          <div className="record-card">
            <div className="record-icon">🚴</div>
            <h4>Cycling Distance</h4>
            <div className="record-value">50 km</div>
            <span className="record-date">Set on Dec 28, 2024</span>
          </div>
        </div>
        <button className="btn-primary">Add New Record</button>
      </div>

      {/* Achievements */}
      <div className="achievements-section">
        <h2>🎖️ Achievements</h2>
        <div className="achievements-grid">
          <div className="achievement-card earned">
            <div className="achievement-icon">🔥</div>
            <h4>7 Day Streak</h4>
            <p>Logged workouts for 7 consecutive days</p>
          </div>
          <div className="achievement-card earned">
            <div className="achievement-icon">💪</div>
            <h4>First PR</h4>
            <p>Set your first personal record</p>
          </div>
          <div className="achievement-card earned">
            <div className="achievement-icon">📸</div>
            <h4>Progress Tracker</h4>
            <p>Added 5 progress photos</p>
          </div>
          <div className="achievement-card locked">
            <div className="achievement-icon">🏆</div>
            <h4>30 Day Warrior</h4>
            <p>Complete 30 days of consistent training</p>
            <div className="achievement-progress">18/30 days</div>
          </div>
          <div className="achievement-card locked">
            <div className="achievement-icon">⚡</div>
            <h4>Strength Master</h4>
            <p>Set 10 personal records</p>
            <div className="achievement-progress">4/10 records</div>
          </div>
          <div className="achievement-card locked">
            <div className="achievement-icon">🎯</div>
            <h4>Goal Crusher</h4>
            <p>Complete 5 fitness goals</p>
            <div className="achievement-progress">2/5 goals</div>
          </div>
        </div>
      </div>

      {/* Progress Insights */}
      <div className="insights-section">
        <h2>📈 Progress Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>Weight Trend</h4>
            <p className="insight-value positive">↓ 2.5 kg</p>
            <p className="insight-desc">Last 30 days</p>
          </div>
          <div className="insight-card">
            <h4>Body Fat</h4>
            <p className="insight-value positive">↓ 1.8%</p>
            <p className="insight-desc">Last 30 days</p>
          </div>
          <div className="insight-card">
            <h4>Muscle Mass</h4>
            <p className="insight-value positive">↑ 1.2 kg</p>
            <p className="insight-desc">Last 30 days</p>
          </div>
          <div className="insight-card">
            <h4>Workouts</h4>
            <p className="insight-value">18 sessions</p>
            <p className="insight-desc">This month</p>
          </div>
        </div>
      </div>

      {/* Add Entry Modal */}
      {showAddEntry && (
        <div className="modal-overlay" onClick={() => setShowAddEntry(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Progress Entry</h2>
              <button className="btn-close" onClick={() => setShowAddEntry(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-section">
                <h3>📊 Body Metrics</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 75.5"
                      value={measurements.weight}
                      onChange={(e) => setMeasurements({...measurements, weight: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Body Fat (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 18.5"
                      value={measurements.bodyFat}
                      onChange={(e) => setMeasurements({...measurements, bodyFat: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>📏 Measurements (cm)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Chest</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 95"
                      value={measurements.chest}
                      onChange={(e) => setMeasurements({...measurements, chest: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Waist</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 80"
                      value={measurements.waist}
                      onChange={(e) => setMeasurements({...measurements, waist: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Hips</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 95"
                      value={measurements.hips}
                      onChange={(e) => setMeasurements({...measurements, hips: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Arms</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 35"
                      value={measurements.arms}
                      onChange={(e) => setMeasurements({...measurements, arms: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Thighs</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 55"
                      value={measurements.thighs}
                      onChange={(e) => setMeasurements({...measurements, thighs: e.target.value})}
                    />
                  </div>
                  <div className="form-group"></div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowAddEntry(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleAddProgress}>
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberProgress;
