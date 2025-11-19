import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MemberProfile.css';

const MemberProfile = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [memberData, setMemberData] = useState(null);
  const [goals, setGoals] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [renewalMonths, setRenewalMonths] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    birthdate: '',
    gender: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  useEffect(() => {
    fetchMemberData();
    fetchGoals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMemberData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/members/${user.userId}`);
      setMemberData(response.data);
      setFormData({
        name: response.data.name || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        address: response.data.address || '',
        birthdate: response.data.birthdate?.split('T')[0] || '',
        gender: response.data.gender || ''
      });
    } catch (error) {
      console.error('Error fetching member data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await api.get(`/goals/member/${user.userId}`);
      setGoals(response.data || []);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const handleRenewSubscription = async () => {
    try {
      const subscriptionId = memberData?.subscription?.subscription_id || 1;
      const pricePerMonth = 50; // Base price per month
      const totalAmount = pricePerMonth * renewalMonths;
      
      await api.post('/payments/renew', {
        member_id: user.userId,
        subscription_id: subscriptionId,
        amount: totalAmount,
        payment_method: 'card',
        months: renewalMonths
      });
      
      setShowRenewModal(false);
      setRenewalMonths(1);
      await fetchMemberData(); // Refresh subscription data
      alert(`Subscription renewed successfully for ${renewalMonths} month(s)!`);
    } catch (error) {
      console.error('Error renewing subscription:', error);
      alert('Failed to renew subscription');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await api.put(`/members/${user.userId}`, formData);
      await fetchMemberData();
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      alert('Password must be at least 6 characters!');
      return;
    }

    try {
      // Call password change API
      await api.post('/password/change-password', {
        email: user.email,
        newPassword: passwordForm.newPassword
      });

      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordChange(false);
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Failed to change password');
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading profile...</div>;
  }

  return (
    <div className="member-profile">
      <div className="profile-header">
        <h1>⚙️ My Profile</h1>
        <p>Manage your personal information and settings</p>
      </div>

      {/* Profile Card */}
      <div className="profile-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {memberData?.name?.charAt(0).toUpperCase() || 'M'}
          </div>
          <div className="profile-info">
            <h2>{memberData?.name || 'Member'}</h2>
            <p className="profile-email">{memberData?.email}</p>
            <span className="profile-badge">Active Member</span>
          </div>
        </div>

        <div className="profile-actions">
          {!editMode ? (
            <button className="btn-primary" onClick={() => setEditMode(true)}>
              Edit Profile
            </button>
          ) : (
            <>
              <button className="btn-secondary" onClick={() => {
                setEditMode(false);
                fetchMemberData();
              }}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleUpdateProfile}>
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Personal Information */}
      <div className="info-section">
        <h2>📝 Personal Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <label>Full Name</label>
            {editMode ? (
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            ) : (
              <div className="info-value">{memberData?.name || '--'}</div>
            )}
          </div>

          <div className="info-item">
            <label>Email Address</label>
            {editMode ? (
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            ) : (
              <div className="info-value">{memberData?.email || '--'}</div>
            )}
          </div>

          <div className="info-item">
            <label>Phone Number</label>
            {editMode ? (
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="e.g., +1234567890"
              />
            ) : (
              <div className="info-value">{memberData?.phone || '--'}</div>
            )}
          </div>

          <div className="info-item">
            <label>Birthdate</label>
            {editMode ? (
              <input
                type="date"
                value={formData.birthdate}
                onChange={(e) => setFormData({...formData, birthdate: e.target.value})}
              />
            ) : (
              <div className="info-value">
                {memberData?.birthdate ? new Date(memberData.birthdate).toLocaleDateString() : '--'}
              </div>
            )}
          </div>

          <div className="info-item">
            <label>Gender</label>
            {editMode ? (
              <select
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            ) : (
              <div className="info-value">
                {memberData?.gender ? memberData.gender.charAt(0).toUpperCase() + memberData.gender.slice(1) : '--'}
              </div>
            )}
          </div>

          <div className="info-item info-item-full">
            <label>Address</label>
            {editMode ? (
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="Enter your full address"
              />
            ) : (
              <div className="info-value">{memberData?.address || '--'}</div>
            )}
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="info-section">
        <h2>🔒 Security</h2>
        <div className="security-content">
          <div className="security-item">
            <div>
              <h3>Password</h3>
              <p>Last changed 30 days ago</p>
            </div>
            <button 
              className="btn-primary"
              onClick={() => setShowPasswordChange(!showPasswordChange)}
            >
              Change Password
            </button>
          </div>

          {showPasswordChange && (
            <div className="password-change-form">
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  placeholder="Enter current password"
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  placeholder="Confirm new password"
                />
              </div>
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setShowPasswordChange(false)}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={handleChangePassword}>
                  Update Password
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subscription Section */}
      <div className="info-section">
        <h2>💳 Subscription</h2>
        <div className="subscription-content">
          <div className="subscription-details">
            <div className="subscription-status">
              <span className="status-badge active">Active</span>
              <h3>Premium Membership</h3>
              <p>Full access to all facilities and classes</p>
            </div>
            <div className="subscription-dates">
              <div className="date-item">
                <span className="date-label">Start Date</span>
                <span className="date-value">
                  {memberData?.subscription?.start_date 
                    ? new Date(memberData.subscription.start_date).toLocaleDateString() 
                    : '--'}
                </span>
              </div>
              <div className="date-item">
                <span className="date-label">End Date</span>
                <span className="date-value">
                  {memberData?.subscription?.end_date 
                    ? new Date(memberData.subscription.end_date).toLocaleDateString() 
                    : '--'}
                </span>
              </div>
              <div className="date-item">
                <span className="date-label">Days Remaining</span>
                <span className="date-value highlight">
                  {memberData?.subscription?.end_date 
                    ? Math.ceil((new Date(memberData.subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24))
                    : '--'} days
                </span>
              </div>
            </div>
          </div>
          <button className="btn-renew" onClick={() => setShowRenewModal(true)}>
            Renew Subscription
          </button>
        </div>
      </div>

      {/* Renewal Modal */}
      {showRenewModal && (
        <div className="modal-overlay" onClick={() => setShowRenewModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Renew Subscription</h2>
              <button className="btn-close" onClick={() => setShowRenewModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="renewal-info">
                <p><strong>Current End Date:</strong> {memberData?.subscription?.end_date 
                  ? new Date(memberData.subscription.end_date).toLocaleDateString() 
                  : 'N/A'}</p>
                
                <div className="form-group">
                  <label>Select Duration:</label>
                  <select 
                    value={renewalMonths} 
                    onChange={(e) => setRenewalMonths(parseInt(e.target.value))}
                  >
                    <option value={1}>1 Month - $50</option>
                    <option value={3}>3 Months - $135 (10% off)</option>
                    <option value={6}>6 Months - $255 (15% off)</option>
                    <option value={12}>12 Months - $480 (20% off)</option>
                  </select>
                </div>
                
                <div className="renewal-summary">
                  <p><strong>Total Amount:</strong> ${renewalMonths === 1 ? 50 : renewalMonths === 3 ? 135 : renewalMonths === 6 ? 255 : 480}</p>
                  <p><strong>New End Date:</strong> {(() => {
                    const currentEnd = memberData?.subscription?.end_date 
                      ? new Date(memberData.subscription.end_date) 
                      : new Date();
                    const newEnd = new Date(currentEnd);
                    newEnd.setMonth(newEnd.getMonth() + renewalMonths);
                    return newEnd.toLocaleDateString();
                  })()}</p>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowRenewModal(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleRenewSubscription}>
                Confirm Renewal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Goals Section */}
      <div className="info-section">
        <h2>🎯 Fitness Goals</h2>
        <div className="goals-content">
          {goals.length > 0 ? (
            goals.map(goal => {
              const progress = goal.target_value > 0 
                ? Math.min(100, Math.round((goal.current_value / goal.target_value) * 100))
                : 0;
              
              const goalIcons = {
                weight: '⚖️',
                muscle: '💪',
                cardio: '🏃',
                strength: '🏋️',
                flexibility: '🤸',
                custom: '🎯'
              };
              
              return (
                <div key={goal.id} className="goal-item">
                  <div className="goal-icon">{goalIcons[goal.goal_type] || '�'}</div>
                  <div className="goal-details">
                    <h4>{goal.goal_name}</h4>
                    <div className="goal-meta">
                      <span>{goal.current_value} / {goal.target_value}</span>
                      {goal.deadline && (
                        <span className="goal-deadline">
                          Due: {new Date(goal.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="goal-progress">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{width: `${progress}%`}}></div>
                      </div>
                      <span className="progress-text">{progress}%</span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-goals">
              <p>No goals set yet</p>
              <p className="no-goals-subtitle">Set your fitness goals to track your progress!</p>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="info-section danger-section">
        <h2>⚠️ Account Actions</h2>
        <div className="danger-content">
          <div className="danger-item">
            <div>
              <h3>Logout</h3>
              <p>Sign out from your account</p>
            </div>
            <button className="btn-danger" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberProfile;
