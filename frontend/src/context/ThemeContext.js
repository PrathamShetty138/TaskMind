import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [scheduledTheme, setScheduledTheme] = useState({
    enabled: false,
    lightStart: '06:00',
    darkStart: '18:00'
  });

  // Check if current time should use dark theme
  const shouldUseDarkTheme = useCallback(() => {
    if (!scheduledTheme.enabled) return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [lightHour, lightMin] = scheduledTheme.lightStart.split(':').map(Number);
    const [darkHour, darkMin] = scheduledTheme.darkStart.split(':').map(Number);
    
    const lightTime = lightHour * 60 + lightMin;
    const darkTime = darkHour * 60 + darkMin;
    
    if (darkTime > lightTime) {
      // Normal case: dark at 18:00, light at 06:00
      return currentTime >= darkTime || currentTime < lightTime;
    } else {
      // Edge case: dark at 22:00, light at 08:00 (crosses midnight)
      return currentTime >= darkTime && currentTime < lightTime;
    }
  }, [scheduledTheme]);

  // Get effective theme (considering auto mode and scheduling)
  const getEffectiveTheme = useCallback((baseTheme) => {
    if (baseTheme === 'auto') {
      if (scheduledTheme.enabled) {
        return shouldUseDarkTheme() ? 'dark' : 'light';
      } else {
        // Use system preference
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
    }
    return baseTheme;
  }, [scheduledTheme, shouldUseDarkTheme]);

  // Apply theme to document
  const applyTheme = useCallback((newTheme) => {
    const root = document.documentElement;
    
    // Remove existing theme classes
    root.classList.remove('theme-light', 'theme-dark', 'theme-auto');
    
    if (newTheme === 'auto') {
      const effectiveTheme = getEffectiveTheme('auto');
      root.classList.add(`theme-${effectiveTheme}`);
    } else {
      root.classList.add(`theme-${newTheme}`);
    }
  }, [getEffectiveTheme]);

  // Load theme from user settings
  useEffect(() => {
    if (initialized) return;
    
    const loadTheme = async () => {
      // First, try localStorage for immediate theme application
      const savedTheme = localStorage.getItem('taskMindTheme') || 'dark';
      const savedSchedule = localStorage.getItem('taskMindScheduledTheme');
      
      if (savedSchedule) {
        const schedule = JSON.parse(savedSchedule);
        setScheduledTheme(schedule);
      }
      
      const effectiveTheme = getEffectiveTheme(savedTheme);
      setTheme(savedTheme);
      applyTheme(effectiveTheme);
      setLoading(false);
      setInitialized(true);
      
      // Then sync with backend in background
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await axios.get('/api/auth/settings', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const userTheme = response.data.settings?.theme;
          const userSchedule = response.data.settings?.scheduledTheme;
          
          if (userTheme && userTheme !== savedTheme) {
            setTheme(userTheme);
            const newEffectiveTheme = getEffectiveTheme(userTheme);
            applyTheme(newEffectiveTheme);
            localStorage.setItem('taskMindTheme', userTheme);
          }
          
          if (userSchedule) {
            setScheduledTheme(userSchedule);
            localStorage.setItem('taskMindScheduledTheme', JSON.stringify(userSchedule));
          }
        }
      } catch (error) {
        console.error('Failed to load theme from backend:', error);
      }
    };

    loadTheme();
  }, [initialized, getEffectiveTheme, applyTheme]);

  // Auto-update theme based on schedule
  useEffect(() => {
    if (!scheduledTheme.enabled || theme !== 'auto') return;

    const checkSchedule = () => {
      const effectiveTheme = getEffectiveTheme('auto');
      applyTheme(effectiveTheme);
    };

    // Check every minute
    const interval = setInterval(checkSchedule, 60000);
    
    // Check immediately
    checkSchedule();

    return () => clearInterval(interval);
  }, [scheduledTheme, theme, getEffectiveTheme, applyTheme]);

  // Change theme
  const changeTheme = async (newTheme) => {
    // Apply theme immediately
    setTheme(newTheme);
    const effectiveTheme = getEffectiveTheme(newTheme);
    applyTheme(effectiveTheme);
    
    // Save to localStorage immediately
    localStorage.setItem('taskMindTheme', newTheme);
    
    // Save to backend in background
    setTimeout(async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await axios.get('/api/auth/settings', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const currentSettings = response.data.settings || {};
          
          await axios.put('/api/auth/settings', {
            settings: {
              ...currentSettings,
              theme: newTheme
            }
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      } catch (error) {
        console.error('Failed to save theme to backend:', error);
      }
    }, 100);
  };

  // Update scheduled theme settings
  const updateScheduledTheme = async (newSchedule) => {
    setScheduledTheme(newSchedule);
    localStorage.setItem('taskMindScheduledTheme', JSON.stringify(newSchedule));
    
    // If auto theme is active, apply the new schedule immediately
    if (theme === 'auto') {
      const effectiveTheme = getEffectiveTheme('auto');
      applyTheme(effectiveTheme);
    }
    
    // Save to backend
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get('/api/auth/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const currentSettings = response.data.settings || {};
        
        await axios.put('/api/auth/settings', {
          settings: {
            ...currentSettings,
            scheduledTheme: newSchedule
          }
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error('Failed to save scheduled theme to backend:', error);
    }
  };

  const value = {
    theme,
    scheduledTheme,
    changeTheme,
    updateScheduledTheme,
    loading,
    effectiveTheme: getEffectiveTheme(theme)
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};