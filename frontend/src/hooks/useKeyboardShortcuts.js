import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const useKeyboardShortcuts = ({
  onNewTask,
  onSearch,
  onToggleComplete,
  onCloseModal,
  onSave,
  onRefresh,
  isModalOpen = false,
  selectedTaskId = null
}) => {
  const navigate = useNavigate();

  const handleKeyDown = useCallback((event) => {
    const { key, ctrlKey, metaKey, altKey, shiftKey, target } = event;
    const isModifierPressed = ctrlKey || metaKey;
    
    // Don't trigger shortcuts when typing in inputs, textareas, or contenteditable elements
    const isTyping = target.tagName === 'INPUT' || 
                     target.tagName === 'TEXTAREA' || 
                     target.contentEditable === 'true' ||
                     target.closest('[contenteditable="true"]');

    // ESC key - always works to close modals
    if (key === 'Escape') {
      if (isModalOpen && onCloseModal) {
        event.preventDefault();
        onCloseModal();
        return;
      }
    }

    // Don't process other shortcuts when typing
    if (isTyping && key !== 'Escape') return;

    // Ctrl/Cmd + N - New Task
    if (isModifierPressed && key === 'n') {
      event.preventDefault();
      if (onNewTask) {
        onNewTask();
      }
      return;
    }

    // Ctrl/Cmd + / - Search
    if (isModifierPressed && key === '/') {
      event.preventDefault();
      if (onSearch) {
        onSearch();
      }
      return;
    }

    // Ctrl/Cmd + S - Save
    if (isModifierPressed && key === 's') {
      event.preventDefault();
      if (onSave) {
        onSave();
      }
      return;
    }

    // Ctrl/Cmd + R - Refresh
    if (isModifierPressed && key === 'r') {
      event.preventDefault();
      if (onRefresh) {
        onRefresh();
      }
      return;
    }

    // Space - Toggle task completion (when task is selected)
    if (key === ' ' && selectedTaskId) {
      event.preventDefault();
      if (onToggleComplete) {
        onToggleComplete(selectedTaskId);
      }
      return;
    }

    // Navigation shortcuts
    if (isModifierPressed && !shiftKey && !altKey) {
      switch (key) {
        case '1':
          event.preventDefault();
          navigate('/');
          break;
        case '2':
          event.preventDefault();
          navigate('/tasks');
          break;
        case '3':
          event.preventDefault();
          navigate('/analytics');
          break;
        case '4':
          event.preventDefault();
          navigate('/profile');
          break;
        case '5':
          event.preventDefault();
          navigate('/settings');
          break;
        default:
          break;
      }
    }

    // Quick actions with Alt key
    if (altKey && !isModifierPressed) {
      switch (key) {
        case 'h':
          event.preventDefault();
          navigate('/');
          break;
        case 't':
          event.preventDefault();
          navigate('/tasks');
          break;
        case 'a':
          event.preventDefault();
          navigate('/analytics');
          break;
        case 'p':
          event.preventDefault();
          navigate('/profile');
          break;
        case 's':
          event.preventDefault();
          navigate('/settings');
          break;
        default:
          break;
      }
    }
  }, [
    navigate,
    onNewTask,
    onSearch,
    onToggleComplete,
    onCloseModal,
    onSave,
    onRefresh,
    isModalOpen,
    selectedTaskId
  ]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Return shortcut info for help display
  return {
    shortcuts: [
      { key: 'Ctrl+N', description: 'Create new task', category: 'Tasks' },
      { key: 'Ctrl+/', description: 'Search tasks', category: 'Navigation' },
      { key: 'Ctrl+S', description: 'Save current form', category: 'Actions' },
      { key: 'Ctrl+R', description: 'Refresh data', category: 'Actions' },
      { key: 'Space', description: 'Toggle task completion', category: 'Tasks' },
      { key: 'Escape', description: 'Close modal/dialog', category: 'Navigation' },
      { key: 'Ctrl+1', description: 'Go to Dashboard', category: 'Navigation' },
      { key: 'Ctrl+2', description: 'Go to Tasks', category: 'Navigation' },
      { key: 'Ctrl+3', description: 'Go to Analytics', category: 'Navigation' },
      { key: 'Ctrl+4', description: 'Go to Profile', category: 'Navigation' },
      { key: 'Ctrl+5', description: 'Go to Settings', category: 'Navigation' },
      { key: 'Alt+H', description: 'Go to Home', category: 'Quick Nav' },
      { key: 'Alt+T', description: 'Go to Tasks', category: 'Quick Nav' },
      { key: 'Alt+A', description: 'Go to Analytics', category: 'Quick Nav' },
      { key: 'Alt+P', description: 'Go to Profile', category: 'Quick Nav' },
      { key: 'Alt+S', description: 'Go to Settings', category: 'Quick Nav' }
    ]
  };
};

export default useKeyboardShortcuts;