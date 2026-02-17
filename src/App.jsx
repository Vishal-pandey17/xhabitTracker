import React, { useState, useEffect } from 'react';
import './App.css';
import { SnackbarProvider, enqueueSnackbar } from 'notistack';
import { MdDelete, MdEdit } from 'react-icons/md';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

function App() {
  const [habits, setHabits] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    reading: false,
    exercise: false,
    meditation: false,
    description: ''
  });

  // Load habits from localStorage on mount
  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    }
  }, []);

  // Save habits to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  const openModal = () => {
    setIsModalOpen(true);
    setIsEditMode(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      reading: false,
      exercise: false,
      meditation: false,
      description: ''
    });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentEditId(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!formData.reading && !formData.exercise && !formData.meditation) {
      enqueueSnackbar('Please select at least one habit', { variant: 'warning' });
      return;
    }

    if (!formData.description || formData.description.trim() === '') {
      enqueueSnackbar('Please enter a description', { variant: 'warning' });
      return;
    }

    if (isEditMode) {
      setHabits(prev => prev.map(habit => 
        habit.id === currentEditId 
          ? { ...formData, id: currentEditId }
          : habit
      ));
      enqueueSnackbar('Habit updated successfully', { variant: 'success' });
    } else {
      const newHabit = {
        ...formData,
        id: Date.now()
      };
      setHabits(prev => [newHabit, ...prev]);
      enqueueSnackbar('Habit added successfully', { variant: 'success' });
    }

    closeModal();
  };

  const handleEdit = (habit) => {
    setIsEditMode(true);
    setCurrentEditId(habit.id);
    setFormData({
      date: habit.date,
      reading: habit.reading,
      exercise: habit.exercise,
      meditation: habit.meditation,
      description: habit.description
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    setHabits(prev => prev.filter(habit => habit.id !== id));
    enqueueSnackbar('Habit deleted successfully', { variant: 'success' });
  };

  // Calculate average completions for pie chart
  const calculateAverageCompletions = () => {
    if (habits.length === 0) {
      return [
        { name: 'Reading', value: 0, color: '#8b5cf6' },
        { name: 'Exercise', value: 0, color: '#f59e0b' },
        { name: 'Meditation', value: 0, color: '#eab308' }
      ];
    }

    const totals = habits.reduce((acc, habit) => {
      if (habit.reading) acc.reading++;
      if (habit.exercise) acc.exercise++;
      if (habit.meditation) acc.meditation++;
      return acc;
    }, { reading: 0, exercise: 0, meditation: 0 });

    return [
      { name: 'Reading', value: totals.reading, color: '#8b5cf6' },
      { name: 'Exercise', value: totals.exercise, color: '#f59e0b' },
      { name: 'Meditation', value: totals.meditation, color: '#eab308' }
    ];
  };

  // Calculate top habits from last week for bar chart
  const calculateTopHabitsLastWeek = () => {
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const lastWeekHabits = habits.filter(habit => {
      const habitDate = new Date(habit.date);
      return habitDate >= lastWeek && habitDate <= today;
    });

    if (lastWeekHabits.length === 0) {
      return [
        { name: 'Reading', count: 0 },
        { name: 'Exercise', count: 0 },
        { name: 'Meditation', count: 0 }
      ];
    }

    const totals = lastWeekHabits.reduce((acc, habit) => {
      if (habit.reading) acc.reading++;
      if (habit.exercise) acc.exercise++;
      if (habit.meditation) acc.meditation++;
      return acc;
    }, { reading: 0, exercise: 0, meditation: 0 });

    return [
      { name: 'Reading', count: totals.reading },
      { name: 'Exercise', count: totals.exercise },
      { name: 'Meditation', count: totals.meditation }
    ];
  };

  const averageData = calculateAverageCompletions();
  const topHabitsData = calculateTopHabitsLastWeek();
  const totalCompletions = averageData.reduce((sum, item) => sum + item.value, 0);

  const formatHabits = (habit) => {
    const selected = [];
    if (habit.reading) selected.push('Reading');
    if (habit.exercise) selected.push('Exercise');
    if (habit.meditation) selected.push('Meditation');
    return selected.join(', ');
  };

  return (
    <SnackbarProvider maxSnack={3}>
      <div className="app-container">
        <div className="habit-tracker">
          <h1>Habit Tracker</h1>
          
          <div className="tracker-content">
            <div className="update-section">
              <h2>Update Today's Progress</h2>
              <button className="add-data-btn" onClick={openModal}>
                + Add data
              </button>
            </div>

            <div className="chart-container">
              <h3>Average Completions</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={averageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
                    outerRadius={80}
                    paddingAngle={0}
                    dataKey="value"
                    label={totalCompletions > 0 ? (entry) => `${Math.round((entry.value / totalCompletions) * 100)}%` : false}
                  >
                    {averageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="legend">
                {averageData.map((item, index) => (
                  <div key={index} className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: item.color }}></div>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="top-habits-section">
              <h3>Top Habits (Last Week)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topHabitsData} layout="horizontal">
                  <XAxis type="number" domain={[0, 'dataMax + 1']} />
                  <YAxis type="category" dataKey="name" width={80} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="recent-completions">
            <h2>Recent Habit Completions</h2>
            <div className="completion-list">
              {habits.length === 0 ? (
                <div className="no-progress">No Progress to show</div>
              ) : (
                habits.map(habit => (
                  <div key={habit.id} className="completion-item">
                    <div className="completion-info">
                      <div className="completion-description">{habit.description}</div>
                      <div className="completion-habits">{formatHabits(habit)}</div>
                    </div>
                    <div className="completion-actions">
                      <span className="completion-date">{habit.date}</span>
                      <button 
                        className="icon-btn delete-btn" 
                        onClick={() => handleDelete(habit.id)}
                        aria-label="Delete habit"
                      >
                        <MdDelete size={20} />
                      </button>
                      <button 
                        className="icon-btn edit-btn" 
                        onClick={() => handleEdit(habit)}
                        aria-label="Edit habit"
                      >
                        <MdEdit size={20} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{isEditMode ? 'Edit Habit' : 'What Did You Do Today?'}</h2>
              <form className="habit-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>{isEditMode ? `Date: ${formData.date}` : 'Date:'}</label>
                  {!isEditMode && (
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                    />
                  )}
                </div>

                <div className="checkbox-group">
                  <div className="checkbox-item">
                    <input
                      type="checkbox"
                      id="reading"
                      name="reading"
                      checked={formData.reading}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="reading">Reading</label>
                  </div>
                  <div className="checkbox-item">
                    <input
                      type="checkbox"
                      id="exercise"
                      name="exercise"
                      checked={formData.exercise}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="exercise">Exercise</label>
                  </div>
                  <div className="checkbox-item">
                    <input
                      type="checkbox"
                      id="meditation"
                      name="meditation"
                      checked={formData.meditation}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="meditation">Meditation</label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Short Description:</label>
                  <input
                    type="text"
                    name="description"
                    placeholder="Enter a short description"
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-buttons">
                  {isEditMode ? (
                    <button type="submit" className="update-btn">Update</button>
                  ) : (
                    <button type="submit" className="submit-btn">Submit</button>
                  )}
                  <button type="button" className="cancel-btn" onClick={closeModal}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SnackbarProvider>
  );
}

export default App;