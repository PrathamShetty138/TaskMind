import React, { useState } from 'react';
import { Plus, RefreshCw, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTask } from '../../context/TaskContext';
import Modal from '../common/Modal';
import TaskFormModal from '../tasks/TaskFormModal';

const QuickActions = () => {
  const navigate = useNavigate();
  const { rescheduleAll, loading } = useTask();
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          className="btn btn-secondary"
          onClick={rescheduleAll}
          disabled={loading}
          title="AI auto-schedule all pending tasks"
        >
          <RefreshCw size={14} />
          Reschedule All
        </button>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/analytics')}
        >
          <BarChart3 size={14} />
          Analytics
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

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Task"
        size="medium"
      >
        <TaskFormModal onClose={() => setShowModal(false)} />
      </Modal>
    </>
  );
};

export default QuickActions;
