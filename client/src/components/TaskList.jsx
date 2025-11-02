import { useState, useEffect } from 'react';
import { api } from '../api.js';

const TaskList = ({ roomId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignto: '',
    status: 'pending'
  });

  useEffect(() => {
    if (roomId) {
      fetchTasks();
    }
  }, [roomId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.getTasks(roomId);
      if (response.success) {
        setTasks(response.tasks || []);
      }
    } catch (err) {
      setError('Failed to load tasks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      setError('Task title is required');
      return;
    }

    try {
      const response = await api.addTask(roomId, newTask);
      if (response.success) {
        setTasks([...tasks, response.task]);
        setNewTask({ title: '', description: '', assignto: '', status: 'pending' });
        setShowAddForm(false);
        setError('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add task');
      console.error(err);
    }
  };

  const handleUpdateTask = async (index, updates) => {
    try {
      const response = await api.updateTask(roomId, index, updates);
      if (response.success) {
        const updatedTasks = [...tasks];
        updatedTasks[index] = response.task;
        setTasks(updatedTasks);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update task');
      console.error(err);
    }
  };

  const handleDeleteTask = async (index) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const response = await api.deleteTask(roomId, index);
      if (response.success) {
        const updatedTasks = tasks.filter((_, i) => i !== index);
        setTasks(updatedTasks);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete task');
      console.error(err);
    }
  };

  const toggleTaskStatus = (index) => {
    const task = tasks[index];
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    handleUpdateTask(index, { status: newStatus });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-600/20 text-green-400 border-green-600/30';
      case 'in-progress':
        return 'bg-blue-600/20 text-blue-400 border-blue-600/30';
      default:
        return 'bg-yellow-600/20 text-yellow-400 border-yellow-600/30';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#36393f]">
      {/* Header */}
      <div className="h-14 bg-[#36393f] border-b border-black/20 px-6 flex justify-between items-center shadow-sm">
        <h2 className="text-xl font-bold text-white">Task Board</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-[#5865F2] text-white rounded-lg hover:bg-[#4752C4] transition-all transform hover:scale-105 font-medium"
        >
          {showAddForm ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-6 mt-4 bg-red-600/20 border border-red-600/50 text-red-300 px-4 py-2 rounded-lg text-sm animate-slideDown">
          {error}
        </div>
      )}

      {/* Add Task Form */}
      {showAddForm && (
        <div className="bg-[#2f3136] border-b border-black/20 p-6 animate-slideDown">
          <form onSubmit={handleAddTask} className="space-y-3">
            <input
              type="text"
              placeholder="Task title *"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full px-4 py-3 bg-[#1E2124] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#5865F2] transition-colors"
              required
            />
            <textarea
              placeholder="Description (optional)"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              rows="2"
              className="w-full px-4 py-3 bg-[#1E2124] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#5865F2] transition-colors resize-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Assign to (optional)"
                value={newTask.assignto}
                onChange={(e) => setNewTask({ ...newTask, assignto: e.target.value })}
                className="flex-1 px-4 py-3 bg-[#1E2124] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#5865F2] transition-colors"
              />
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                className="px-4 py-3 bg-[#1E2124] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#5865F2] transition-colors"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full px-4 py-3 bg-[#5865F2] text-white rounded-lg hover:bg-[#4752C4] transition-all transform hover:scale-105 font-medium"
            >
              Add Task
            </button>
          </form>
        </div>
      )}

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">
        {tasks.length === 0 ? (
          <div className="text-center text-gray-400 mt-20 animate-fadeIn">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-xl mb-2">No tasks yet</p>
            <p className="text-sm">Click "Add Task" to create your first task</p>
          </div>
        ) : (
          <div className="grid gap-4 max-w-4xl mx-auto">
            {tasks.map((task, index) => (
              <div
                key={index}
                className="bg-[#2f3136] rounded-lg border border-gray-700/50 p-4 hover:border-[#5865F2]/50 transition-all transform hover:scale-[1.02] animate-slideUp"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => toggleTaskStatus(index)}
                      className="mt-1 w-5 h-5 text-[#5865F2] bg-[#1E2124] border-gray-600 rounded focus:ring-[#5865F2] focus:ring-2 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-2 ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-gray-400 mb-3">{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                        {task.assignto && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            👤 {task.assignto}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteTask(index)}
                    className="text-red-400 hover:text-red-300 px-3 py-1 text-sm font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
