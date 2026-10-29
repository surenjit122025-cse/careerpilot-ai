import { useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus, Trash2, ListTodo } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';

export default function TodaysTasksCard({ initialTasks = [] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');

  const toggleTask = (taskId) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const nextState = !t.completed;
        if (nextState) {
          toast.success(`Task completed: "${t.title}"`, {
            style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
          });
        }
        return { ...t, completed: nextState };
      }
      return t;
    });
    setTasks(updated);
    dashboardService.saveTasks(updated);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      dueTime: 'Today',
      priority: newPriority,
      completed: false,
      category: 'General',
    };

    const updated = [newTask, ...tasks];
    setTasks(updated);
    dashboardService.saveTasks(updated);
    setNewTitle('');
    setIsAdding(false);
    toast.success('New daily task added!', {
      style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
    });
  };

  const deleteTask = (taskId) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    dashboardService.saveTasks(updated);
    toast('Task removed.', {
      icon: '🗑️',
      style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
    });
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400">
            <ListTodo className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Today's Action Items</h3>
            <span className="text-[11px] text-slate-400">
              {completedCount} of {tasks.length} tasks completed
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-[11px] font-semibold">{isAdding ? 'Cancel' : 'Add Task'}</span>
        </button>
      </div>

      {/* Add Task Input Form */}
      {isAdding && (
        <form onSubmit={handleAddTask} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What do you need to accomplish today?"
            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500"
            autoFocus
          />
          <div className="flex items-center justify-between">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-300 px-2 py-1"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <button
              type="submit"
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      {tasks.length === 0 ? (
        <div className="p-6 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl space-y-1">
          <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-400 opacity-60" />
          <p className="text-xs font-medium text-slate-300">All clear! No pending tasks.</p>
          <p className="text-[11px] text-slate-500">Add a custom task to stay ahead on your learning plan.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`group flex items-start justify-between p-3 rounded-xl border transition ${
                task.completed
                  ? 'bg-slate-950/40 border-slate-800/40 opacity-60'
                  : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex items-start gap-2.5 text-left flex-1"
              >
                {task.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 mt-0.5 shrink-0 group-hover:text-indigo-400 transition" />
                )}
                <div>
                  <span
                    className={`text-xs font-medium block leading-snug ${
                      task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>{task.dueTime}</span>
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${
                    task.priority === 'High'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : task.priority === 'Medium'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {task.priority}
                </span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
