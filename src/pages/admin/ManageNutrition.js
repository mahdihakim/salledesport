import React, { useState, useEffect } from 'react';
import { nutritionAPI, membersAPI } from '../../services/api';
import './ManageNutrition.css';

const ManageNutrition = () => {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [meals, setMeals] = useState([]);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  
  const [planFormData, setPlanFormData] = useState({
    name: '',
    description: '',
    goal: 'general_health',
    daily_calories: '',
    protein_grams: '',
    carbs_grams: '',
    fats_grams: '',
    meals_per_day: 3
  });

  const [assignFormData, setAssignFormData] = useState({
    member_id: '',
    nutrition_plan_id: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    notes: ''
  });

  useEffect(() => {
    fetchPlans();
    fetchMembers();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await nutritionAPI.getAll();
      setPlans(response.data.plans);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await membersAPI.getAll();
      setMembers(response.data.members);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchPlanDetails = async (planId) => {
    try {
      const response = await nutritionAPI.getById(planId);
      setSelectedPlan(response.data.plan);
      setMeals(response.data.meals);
    } catch (error) {
      console.error('Error fetching plan details:', error);
    }
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    try {
      await nutritionAPI.create(planFormData);
      setShowPlanForm(false);
      resetPlanForm();
      fetchPlans();
    } catch (error) {
      console.error('Error creating plan:', error);
      alert('Failed to create nutrition plan');
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      await nutritionAPI.assignToMember(assignFormData);
      setShowAssignForm(false);
      resetAssignForm();
      alert('Nutrition plan assigned successfully!');
    } catch (error) {
      console.error('Error assigning plan:', error);
      alert('Failed to assign nutrition plan');
    }
  };

  const resetPlanForm = () => {
    setPlanFormData({
      name: '',
      description: '',
      goal: 'general_health',
      daily_calories: '',
      protein_grams: '',
      carbs_grams: '',
      fats_grams: '',
      meals_per_day: 3
    });
  };

  const resetAssignForm = () => {
    setAssignFormData({
      member_id: '',
      nutrition_plan_id: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      notes: ''
    });
  };

  const getMealsByType = (type) => {
    return meals.filter((meal) => meal.meal_type === type);
  };

  return (
    <div className="manage-nutrition">
      <div className="page-header">
        <h1>Manage Nutrition Plans</h1>
        <div>
          <button className="btn btn-success" onClick={() => setShowAssignForm(true)} style={{ marginRight: '10px' }}>
            Assign to Member
          </button>
          <button className="btn btn-primary" onClick={() => setShowPlanForm(true)}>
            + Add Nutrition Plan
          </button>
        </div>
      </div>

      {showPlanForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create Nutrition Plan</h2>
              <button onClick={() => setShowPlanForm(false)} className="close-btn">&times;</button>
            </div>
            <form onSubmit={handlePlanSubmit}>
              <div className="form-group">
                <label>Plan Name *</label>
                <input
                  type="text"
                  value={planFormData.name}
                  onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={planFormData.description}
                  onChange={(e) => setPlanFormData({ ...planFormData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Goal *</label>
                <select
                  value={planFormData.goal}
                  onChange={(e) => setPlanFormData({ ...planFormData, goal: e.target.value })}
                  required
                >
                  <option value="weight_loss">Weight Loss</option>
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="endurance">Endurance</option>
                  <option value="general_health">General Health</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Daily Calories *</label>
                  <input
                    type="number"
                    value={planFormData.daily_calories}
                    onChange={(e) => setPlanFormData({ ...planFormData, daily_calories: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Meals Per Day *</label>
                  <input
                    type="number"
                    value={planFormData.meals_per_day}
                    onChange={(e) => setPlanFormData({ ...planFormData, meals_per_day: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Protein (g) *</label>
                  <input
                    type="number"
                    value={planFormData.protein_grams}
                    onChange={(e) => setPlanFormData({ ...planFormData, protein_grams: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Carbs (g) *</label>
                  <input
                    type="number"
                    value={planFormData.carbs_grams}
                    onChange={(e) => setPlanFormData({ ...planFormData, carbs_grams: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Fats (g) *</label>
                  <input
                    type="number"
                    value={planFormData.fats_grams}
                    onChange={(e) => setPlanFormData({ ...planFormData, fats_grams: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPlanForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Create Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssignForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Assign Nutrition Plan to Member</h2>
              <button onClick={() => setShowAssignForm(false)} className="close-btn">&times;</button>
            </div>
            <form onSubmit={handleAssignSubmit}>
              <div className="form-group">
                <label>Member *</label>
                <select
                  value={assignFormData.member_id}
                  onChange={(e) => setAssignFormData({ ...assignFormData, member_id: e.target.value })}
                  required
                >
                  <option value="">Select Member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.first_name} {member.last_name} - {member.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Nutrition Plan *</label>
                <select
                  value={assignFormData.nutrition_plan_id}
                  onChange={(e) => setAssignFormData({ ...assignFormData, nutrition_plan_id: e.target.value })}
                  required
                >
                  <option value="">Select Plan</option>
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} - {plan.goal.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    value={assignFormData.start_date}
                    onChange={(e) => setAssignFormData({ ...assignFormData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={assignFormData.end_date}
                    onChange={(e) => setAssignFormData({ ...assignFormData, end_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={assignFormData.notes}
                  onChange={(e) => setAssignFormData({ ...assignFormData, notes: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAssignForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">Assign Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="plans-grid">
        {plans.map((plan) => (
          <div key={plan.id} className="plan-card" onClick={() => fetchPlanDetails(plan.id)}>
            <h3>{plan.name}</h3>
            <p className="plan-goal">🎯 {plan.goal.replace('_', ' ').toUpperCase()}</p>
            <p className="plan-description">{plan.description}</p>
            <div className="plan-macros">
              <div className="macro">
                <span className="macro-label">Calories</span>
                <span className="macro-value">{plan.daily_calories}</span>
              </div>
              <div className="macro">
                <span className="macro-label">Protein</span>
                <span className="macro-value">{plan.protein_grams}g</span>
              </div>
              <div className="macro">
                <span className="macro-label">Carbs</span>
                <span className="macro-value">{plan.carbs_grams}g</span>
              </div>
              <div className="macro">
                <span className="macro-label">Fats</span>
                <span className="macro-value">{plan.fats_grams}g</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <div className="plan-details">
          <h2>Meal Plan: {selectedPlan.name}</h2>
          <div className="meals-section">
            {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
              const typeMeals = getMealsByType(mealType);
              if (typeMeals.length === 0) return null;
              return (
                <div key={mealType} className="meal-type-section">
                  <h3>{mealType.charAt(0).toUpperCase() + mealType.slice(1)}</h3>
                  {typeMeals.map((meal) => (
                    <div key={meal.id} className="meal-card">
                      <h4>{meal.name}</h4>
                      <p>{meal.description}</p>
                      <div className="meal-macros">
                        <span>🔥 {meal.calories} cal</span>
                        <span>🥩 {meal.protein_grams}g protein</span>
                        <span>🍞 {meal.carbs_grams}g carbs</span>
                        <span>🥑 {meal.fats_grams}g fats</span>
                      </div>
                      {meal.ingredients && (
                        <div className="meal-info">
                          <strong>Ingredients:</strong>
                          <p>{meal.ingredients}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageNutrition;
