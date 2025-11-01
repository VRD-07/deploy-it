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

  // Fetch tasks on mount and when roomId changes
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
        return 'bg-green-100 text-green-800 border-green-300';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading tasks...
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Tasks</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          {showAddForm ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 m-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Add Task Form */}
      {showAddForm && (
        <div className="bg-white border-b border-gray-200 p-4">
          <form onSubmit={handleAddTask} className="space-y-3">
            <input
              type="text"
              placeholder="Task title *"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <textarea
              placeholder="Description (optional)"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              rows="2"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Assign to (optional)"
                value={newTask.assignto}
                onChange={(e) => setNewTask({ ...newTask, assignto: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Add Task
            </button>
          </form>
        </div>
      )}

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto p-4">
        {tasks.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p className="text-lg mb-2">No tasks yet</p>
            <p className="text-sm">Click "Add Task" to create your first task</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="checkbox"
                        checked={task.status === 'completed'}
                        onChange={() => toggleTaskStatus(index)}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <h3 className={`font-semibold ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                        {task.title}
                      </h3>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-600 mb-2 ml-7">{task.description}</p>
                    )}
                    <div className="flex items-center gap-3 ml-7 flex-wrap">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                      {task.assignto && (
                        <span className="text-xs text-gray-600">
                          👤 {task.assignto}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteTask(index)}
                    className="text-red-600 hover:text-red-800 px-2 py-1 text-sm font-medium"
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

