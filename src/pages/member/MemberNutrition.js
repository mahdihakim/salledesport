import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MemberNutrition.css';

const MemberNutrition = () => {
  const { user } = useAuth();
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [mealLog, setMealLog] = useState([]);
  const [todayCalories, setTodayCalories] = useState(0);
  const [todayMacros, setTodayMacros] = useState({ protein: 0, carbs: 0, fats: 0 });
  const [loading, setLoading] = useState(true);
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [newMeal, setNewMeal] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: '',
    time: 'breakfast'
  });

  useEffect(() => {
    fetchNutritionData();
  }, []);

  const fetchNutritionData = async () => {
    try {
      setLoading(true);
      
      // Fetch nutrition plans
      const nutritionRes = await api.get('/nutrition');
      const memberPlan = nutritionRes.data.find(n => n.member_id === user.userId);
      
      setNutritionPlan(memberPlan || {
        plan_name: 'Standard Plan',
        calories: 2000,
        protein: 150,
        carbs: 200,
        fats: 60,
        description: 'Balanced nutrition plan for general fitness'
      });
      
      // Fetch today's meals
      const mealsRes = await api.get(`/meals/member/${user.userId}/today`);
      setMealLog(mealsRes.data.meals || []);
      
      // Set totals
      if (mealsRes.data.totals) {
        setTodayCalories(mealsRes.data.totals.calories);
        setTodayMacros({
          protein: mealsRes.data.totals.protein,
          carbs: mealsRes.data.totals.carbs,
          fats: mealsRes.data.totals.fats
        });
      }
      
    } catch (error) {
      console.error('Error fetching nutrition data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMeal = async () => {
    if (!newMeal.name || !newMeal.calories) {
      alert('Please enter meal name and calories');
      return;
    }
    
    try {
      await api.post('/meals', {
        member_id: user.userId,
        meal_name: newMeal.name,
        meal_time: newMeal.time,
        calories: parseInt(newMeal.calories) || 0,
        protein: parseInt(newMeal.protein) || 0,
        carbs: parseInt(newMeal.carbs) || 0,
        fats: parseInt(newMeal.fats) || 0
      });
      
      setNewMeal({ name: '', calories: '', protein: '', carbs: '', fats: '', time: 'breakfast' });
      setShowAddMeal(false);
      fetchNutritionData(); // Refresh data
      alert('Meal logged successfully!');
    } catch (error) {
      console.error('Error adding meal:', error);
      alert('Failed to log meal');
    }
  };

  const handleDeleteMeal = async (mealId) => {
    if (!window.confirm('Are you sure you want to delete this meal?')) {
      return;
    }
    
    try {
      await api.delete(`/meals/${mealId}`);
      fetchNutritionData(); // Refresh data
    } catch (error) {
      console.error('Error deleting meal:', error);
      alert('Failed to delete meal');
    }
  };

  const getProgressPercent = (current, target) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  const getMealIcon = (time) => {
    const icons = {
      breakfast: '🍳',
      lunch: '🍱',
      dinner: '🍽️',
      snack: '🍎'
    };
    return icons[time] || '🍴';
  };

  if (loading) {
    return <div className="loading-spinner">Loading nutrition plan...</div>;
  }

  return (
    <div className="member-nutrition">
      <div className="nutrition-header">
        <div>
          <h1>🥗 Nutrition Plan</h1>
          <p>Track your daily nutrition and stay on target</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddMeal(true)}>
          + Log Meal
        </button>
      </div>

      {/* Daily Overview */}
      <div className="daily-overview">
        <div className="overview-card calories-card">
          <div className="overview-header">
            <h3>🔥 Calories</h3>
            <span className="overview-value">{todayCalories} / {nutritionPlan.calories}</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill calories-fill"
              style={{ width: `${getProgressPercent(todayCalories, nutritionPlan.calories)}%` }}
            />
          </div>
          <p className="remaining-text">
            {nutritionPlan.calories - todayCalories > 0 
              ? `${nutritionPlan.calories - todayCalories} kcal remaining`
              : 'Target reached! 🎉'
            }
          </p>
        </div>
      </div>

      {/* Macros Cards */}
      <div className="macros-grid">
        <div className="macro-card protein-card">
          <div className="macro-icon">💪</div>
          <h3>Protein</h3>
          <div className="macro-value">{todayMacros.protein}g / {nutritionPlan.protein}g</div>
          <div className="progress-bar">
            <div 
              className="progress-fill protein-fill"
              style={{ width: `${getProgressPercent(todayMacros.protein, nutritionPlan.protein)}%` }}
            />
          </div>
        </div>

        <div className="macro-card carbs-card">
          <div className="macro-icon">🍞</div>
          <h3>Carbs</h3>
          <div className="macro-value">{todayMacros.carbs}g / {nutritionPlan.carbs}g</div>
          <div className="progress-bar">
            <div 
              className="progress-fill carbs-fill"
              style={{ width: `${getProgressPercent(todayMacros.carbs, nutritionPlan.carbs)}%` }}
            />
          </div>
        </div>

        <div className="macro-card fats-card">
          <div className="macro-icon">🥑</div>
          <h3>Fats</h3>
          <div className="macro-value">{todayMacros.fats}g / {nutritionPlan.fats}g</div>
          <div className="progress-bar">
            <div 
              className="progress-fill fats-fill"
              style={{ width: `${getProgressPercent(todayMacros.fats, nutritionPlan.fats)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Meal Log */}
      <div className="meal-log-section">
        <h2>📝 Today's Meals</h2>
        
        {['breakfast', 'lunch', 'dinner', 'snack'].map(mealTime => (
          <div key={mealTime} className="meal-time-group">
            <h3 className="meal-time-header">
              {getMealIcon(mealTime)} {mealTime.charAt(0).toUpperCase() + mealTime.slice(1)}
            </h3>
            
            <div className="meals-list">
              {mealLog.filter(meal => meal.meal_time === mealTime).length > 0 ? (
                mealLog.filter(meal => meal.meal_time === mealTime).map(meal => (
                  <div key={meal.id} className="meal-item">
                    <div className="meal-details">
                      <h4>{meal.meal_name}</h4>
                      <div className="meal-macros">
                        <span className="macro-badge calories-badge">{meal.calories} kcal</span>
                        <span className="macro-badge protein-badge">P: {meal.protein}g</span>
                        <span className="macro-badge carbs-badge">C: {meal.carbs}g</span>
                        <span className="macro-badge fats-badge">F: {meal.fats}g</span>
                      </div>
                    </div>
                    <button 
                      className="btn-delete"
                      onClick={() => handleDeleteMeal(meal.id)}
                    >
                      🗑️
                    </button>
                  </div>
                ))
              ) : (
                <div className="no-meals">
                  No meals logged for {mealTime}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Meal Suggestions */}
      <div className="meal-suggestions">
        <h2>💡 Meal Suggestions</h2>
        <div className="suggestions-grid">
          <div className="suggestion-card">
            <div className="suggestion-image">🥗</div>
            <h4>Greek Salad with Chicken</h4>
            <p className="suggestion-calories">450 kcal</p>
            <p className="suggestion-macros">P: 45g | C: 30g | F: 15g</p>
            <button className="btn-sm">Add to Log</button>
          </div>
          
          <div className="suggestion-card">
            <div className="suggestion-image">🍲</div>
            <h4>Quinoa Bowl with Veggies</h4>
            <p className="suggestion-calories">380 kcal</p>
            <p className="suggestion-macros">P: 18g | C: 55g | F: 10g</p>
            <button className="btn-sm">Add to Log</button>
          </div>
          
          <div className="suggestion-card">
            <div className="suggestion-image">🥙</div>
            <h4>Turkey Wrap</h4>
            <p className="suggestion-calories">420 kcal</p>
            <p className="suggestion-macros">P: 35g | C: 45g | F: 12g</p>
            <button className="btn-sm">Add to Log</button>
          </div>
          
          <div className="suggestion-card">
            <div className="suggestion-image">🍗</div>
            <h4>Grilled Salmon & Rice</h4>
            <p className="suggestion-calories">520 kcal</p>
            <p className="suggestion-macros">P: 42g | C: 48g | F: 18g</p>
            <button className="btn-sm">Add to Log</button>
          </div>
        </div>
      </div>

      {/* Hydration Tracker */}
      <div className="hydration-section">
        <h2>💧 Hydration Tracker</h2>
        <div className="hydration-content">
          <div className="hydration-goal">
            <h3>Daily Goal: 8 glasses (2L)</h3>
            <div className="water-glasses">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((glass) => (
                <div key={glass} className="glass-icon">💧</div>
              ))}
            </div>
            <button className="btn-primary">Log Water</button>
          </div>
          <div className="hydration-tips">
            <h4>💡 Hydration Tips</h4>
            <ul>
              <li>Start your day with a glass of water</li>
              <li>Drink before you feel thirsty</li>
              <li>Keep a water bottle with you</li>
              <li>Add lemon or cucumber for flavor</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Nutrition Tips */}
      <div className="nutrition-tips">
        <h2>🍎 Nutrition Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-icon">🥦</div>
            <h4>Eat the Rainbow</h4>
            <p>Include colorful fruits and vegetables in every meal for diverse nutrients</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🍗</div>
            <h4>Protein Power</h4>
            <p>Aim for 1.6-2.2g of protein per kg of body weight for muscle building</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">⏰</div>
            <h4>Meal Timing</h4>
            <p>Eat within 30-60 minutes after workout for optimal recovery</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🚫</div>
            <h4>Avoid Processed</h4>
            <p>Minimize processed foods and focus on whole, natural ingredients</p>
          </div>
        </div>
      </div>

      {/* Add Meal Modal */}
      {showAddMeal && (
        <div className="modal-overlay" onClick={() => setShowAddMeal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Log New Meal</h2>
              <button className="btn-close" onClick={() => setShowAddMeal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Meal Time</label>
                <select
                  value={newMeal.time}
                  onChange={(e) => setNewMeal({...newMeal, time: e.target.value})}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Meal Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Grilled Chicken Breast"
                  value={newMeal.name}
                  onChange={(e) => setNewMeal({...newMeal, name: e.target.value})}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Calories *</label>
                  <input
                    type="number"
                    placeholder="e.g., 450"
                    value={newMeal.calories}
                    onChange={(e) => setNewMeal({...newMeal, calories: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Protein (g)</label>
                  <input
                    type="number"
                    placeholder="e.g., 35"
                    value={newMeal.protein}
                    onChange={(e) => setNewMeal({...newMeal, protein: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Carbs (g)</label>
                  <input
                    type="number"
                    placeholder="e.g., 40"
                    value={newMeal.carbs}
                    onChange={(e) => setNewMeal({...newMeal, carbs: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Fats (g)</label>
                  <input
                    type="number"
                    placeholder="e.g., 15"
                    value={newMeal.fats}
                    onChange={(e) => setNewMeal({...newMeal, fats: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowAddMeal(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleAddMeal}>
                Add Meal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberNutrition;
