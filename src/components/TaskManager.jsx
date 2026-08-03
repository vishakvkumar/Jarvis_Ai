import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Plus, Trash2, Edit2, Filter } from 'lucide-react';

export default function TaskManager() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('jarvis_tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'System Security Calibration', dueDate: '2026-08-04', priority: 'High', completed: false, category: 'System' },
      { id: '2', title: 'Review Neural Memory Logs', dueDate: '2026-08-05', priority: 'Medium', completed: true, category: 'AI' },
      { id: '3', title: 'Automated Diagnostic Suite Run', dueDate: '2026-08-06', priority: 'Low', completed: false, category: 'Maintenance' },
    ];
  });

  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('General');

  useEffect(() => {
    localStorage.setItem('jarvis_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, title, dueDate, priority, category } : t));
    } else {
      const newTask = {
        id: Date.now().toString(),
        title,
        dueDate,
        priority,
        completed: false,
        category,
      };
      setTasks([newTask, ...tasks]);
    }
    closeModal();
  };

  const toggleTaskComplete = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDueDate(task.dueDate);
    setPriority(task.priority);
    setCategory(task.category || 'General');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setTitle('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority('Medium');
    setCategory('General');
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    if (filter === 'high') return task.priority === 'High';
    return true;
  });

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-violet-600" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            TASKS & CALENDAR
          </h2>
          <span className="text-xs font-semibold bg-violet-50 text-violet-700 px-2.5 py-0.5 rounded-full border border-violet-200">
            {tasks.filter(t => !t.completed).length} PENDING
          </span>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white px-3.5 py-1.5 rounded-lg transition shadow-md shadow-violet-200"
        >
          <Plus className="w-4 h-4" /> ADD TASK
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 text-xs">
        <Filter className="w-3.5 h-3.5 text-slate-500" />
        {['all', 'pending', 'completed', 'high'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full uppercase transition border ${
              filter === f
                ? 'bg-violet-600 text-white border-violet-600 font-bold shadow-sm'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No tasks found in this view.
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              key={task.id}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                task.completed
                  ? 'bg-slate-50 border-slate-200 opacity-60'
                  : 'bg-white border-slate-200 shadow-sm hover:border-violet-300'
              }`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <button
                  onClick={() => toggleTaskComplete(task.id)}
                  className="text-violet-600 hover:text-violet-700 focus:outline-none"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-violet-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-violet-500" /> {task.dueDate}
                    </span>
                    <span className="bg-slate-100 px-2 py-0.2 rounded-full text-[10px] text-slate-700 border border-slate-200 font-sans">
                      {task.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                  task.priority === 'High'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : task.priority === 'Medium'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {task.priority}
                </span>

                <button
                  onClick={() => openEditModal(task)}
                  className="p-1 text-slate-400 hover:text-violet-600 transition"
                  title="Edit Task"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1 text-slate-400 hover:text-red-600 transition"
                  title="Delete Task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="hud-panel w-full max-w-md rounded-2xl p-6 border border-slate-200 bg-white shadow-2xl">
            <h3 className="font-bold text-slate-900 text-lg mb-4">
              {editingTask ? 'EDIT TASK' : 'CREATE NEW TASK'}
            </h3>
            <form onSubmit={handleSaveTask} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task details..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. System, Personal, Work"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white rounded-lg shadow-md shadow-violet-200"
                >
                  SAVE TASK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
