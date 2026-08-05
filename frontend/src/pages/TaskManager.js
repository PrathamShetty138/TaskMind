import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, RefreshCw, Zap, CheckSquare } from 'lucide-react';
import { useTask } from '../context/TaskContext';
import TaskList from '../components/tasks/TaskList';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskFormModal from '../components/tasks/TaskFormModal';
import Modal from '../components/common/Modal';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';

const TaskManager = () => {
  const { tasks, loading, rescheduleAll, refreshTasks } = useTask();
  const [showModal, setShowModal] = useState(false);

  useKeyboardShortcuts({
    onNewTask:    () => setShowModal(true),
    onCloseModal: () => setShowModal(false),
    onRefresh:    refreshTasks,
    isModalOpen:  showModal,
  });

  const pendingCount   = tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .3 }}
    >
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Task Manager</h1>
          <p className="page-subtitle">
            Create, manage, and AI-schedule your tasks
            {tasks.length > 0 && (
              <span style={{ marginLeft: 8, color: 'var(--text-3)' }}>
                · {pendingCount} active · {completedCount} done
              </span>
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-secondary"
            onClick={rescheduleAll}
            disabled={loading}
            title="Auto-schedule all pending tasks with AI"
          >
            <RefreshCw size={14} />
            Reschedule All
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            title="Create new task (Ctrl+N)"
          >
            <Plus size={15} />
            Add Task
          </button>
        </div>
      </div>

      {/* ── Keyboard shortcut hint ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 18px',
        background: 'linear-gradient(135deg, rgba(99,102,241,.08), rgba(124,58,237,.06))',
        border: '1px solid rgba(99,102,241,.18)',
        borderRadius: 'var(--r-lg)',
        marginBottom: 24,
        fontSize: '.8rem', color: 'var(--accent-hover)',
      }}>
        <Zap size={13} style={{ flexShrink: 0 }} />
        <span>
          <strong>AI Tip:</strong> Press <kbd>Ctrl+N</kbd> to create a task instantly,&nbsp;
          <kbd>Ctrl+/</kbd> to search, or hit "Reschedule All" to let AI optimise your day.
        </span>
      </div>

      {/* ── Body ── */}
      <div className="grid-sidebar">
        <TaskFilters />
        <TaskList tasks={tasks} loading={loading} />
      </div>

      {/* ── Create Task Modal ── */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Task"
        size="medium"
      >
        <TaskFormModal onClose={() => setShowModal(false)} />
      </Modal>
    </motion.div>
  );
};

export default TaskManager;
