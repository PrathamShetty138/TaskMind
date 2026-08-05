import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const TaskContext = createContext();

const initialState = {
  tasks: [],
  loading: false,
  error: null,
  stats: null,
  filters: {
    status: 'all',
    priority: 'all',
    category: 'all'
  }
};

const taskReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_TASKS':
      return { ...state, tasks: action.payload, loading: false, error: null };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task._id === action.payload._id ? action.payload : task
        )
      };
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task._id !== action.payload)
      };
    
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    
    default:
      return state;
  }
};

export const TaskProvider = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // API Functions
  const fetchTasks = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') {
          params.append(key, value);
        }
      });
      
      const response = await axios.get(`/api/tasks?${params}`);
      dispatch({ type: 'SET_TASKS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      
      // Only show error toast if user is authenticated (has token)
      const token = localStorage.getItem('token');
      if (token) {
        console.error('Failed to fetch tasks:', error);
        // Don't show toast for network errors on initial load
        if (error.response && error.response.status !== 401) {
          toast.error('Failed to fetch tasks');
        }
      }
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/tasks/stats/dashboard');
      dispatch({ type: 'SET_STATS', payload: response.data });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const createTask = async (taskData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.post('/api/tasks', taskData);
      
      // Backend returns the task directly, not wrapped in a task property
      if (response.data) {
        dispatch({ type: 'ADD_TASK', payload: response.data });
        toast.success('Task created successfully!');
        
        // Refresh all tasks to get updated schedule
        await fetchTasks(state.filters);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      toast.error('Failed to create task');
      console.error('Task creation error:', error);
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const response = await axios.put(`/api/tasks/${taskId}`, updates);
      
      if (response.data) {
        dispatch({ type: 'UPDATE_TASK', payload: response.data });
        toast.success('Task updated successfully!');
        
        // Refresh tasks to get updated data
        await fetchTasks(state.filters);
      }
    } catch (error) {
      toast.error('Failed to update task');
      console.error('Task update error:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`);
      dispatch({ type: 'DELETE_TASK', payload: taskId });
      toast.success('Task deleted successfully!');
      
      // Refresh tasks to get updated schedule
      await fetchTasks(state.filters);
    } catch (error) {
      toast.error('Failed to delete task');
      console.error('Delete task error:', error);
    }
  };

  const rescheduleAll = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.post('/api/tasks/reschedule');
      
      if (response.data.tasks) {
        dispatch({ type: 'SET_TASKS', payload: response.data.tasks });
        toast.success('All tasks rescheduled successfully!');
      } else {
        // If no tasks returned, just refresh the current tasks
        await fetchTasks(state.filters);
        toast.success('Tasks rescheduled successfully!');
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      toast.error('Failed to reschedule tasks');
      console.error('Reschedule error:', error);
    }
  };

  const bulkUpdateTasks = async (taskIds, updates) => {
    try {
      const response = await axios.put('/api/tasks/bulk/update', {
        taskIds,
        updates
      });
      
      toast.success(response.data.message);
      await fetchTasks(state.filters);
      await fetchStats();
    } catch (error) {
      toast.error('Failed to update tasks');
    }
  };

  const setFilters = (newFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: newFilters });
  };

  // Initial data fetch - only if authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchTasks();
    }
  }, []);

  // Refetch when filters change - only if authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchTasks(state.filters);
    }
  }, [state.filters]);

  const refreshTasks = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      await fetchTasks(state.filters);
      await fetchStats();
    }
  };

  const value = {
    ...state,
    fetchTasks,
    fetchStats,
    createTask,
    updateTask,
    deleteTask,
    rescheduleAll,
    bulkUpdateTasks,
    setFilters,
    refreshTasks
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};