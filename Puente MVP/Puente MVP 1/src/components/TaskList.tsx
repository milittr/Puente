import { useState } from 'react';
import { CheckCircle, Circle, AlertCircle, Clock, Plus } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Task = Database['public']['Tables']['tasks']['Row'];

interface TaskListProps {
  tasks: Task[];
  onTaskUpdate: (taskId: string, status: string) => void;
  onTaskCreate?: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => void;
  projectId: string;
}

export function TaskList({ tasks, onTaskUpdate, onTaskCreate, projectId }: TaskListProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: '',
    due_date: '',
    phase: 'SD',
    status: 'To Do',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onTaskCreate && formData.title && formData.assigned_to) {
      onTaskCreate({
        project_id: projectId,
        title: formData.title,
        description: formData.description,
        assigned_to: formData.assigned_to,
        due_date: formData.due_date || null,
        phase: formData.phase,
        status: formData.status,
      });
      setFormData({ title: '', description: '', assigned_to: '', due_date: '', phase: 'SD', status: 'To Do' });
      setShowForm(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Blocked':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'Waiting for Approval':
        return <Clock className="w-5 h-5 text-amber-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Complete':
        return 'bg-green-50 border-green-200';
      case 'Blocked':
        return 'bg-red-50 border-red-200';
      case 'Waiting for Approval':
        return 'bg-amber-50 border-amber-200';
      case 'In Progress':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'SD':
        return 'bg-blue-100 text-blue-800';
      case 'DD':
        return 'bg-amber-100 text-amber-800';
      case 'CD':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const isOverdue = (dueDate: string | null, status: string) => {
    if (!dueDate || status === 'Complete') return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-4">
      {showForm && (
        <form onSubmit={handleSubmit} className="border-2 border-[#FF6B58] rounded-xl p-6 bg-orange-50">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Task title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
              required
            />
            <input
              type="text"
              placeholder="Assigned to"
              value={formData.assigned_to}
              onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
              required
            />
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
            />
            <select
              value={formData.phase}
              onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
            >
              <option value="SD">SD - Schematic Design</option>
              <option value="DD">DD - Design Development</option>
              <option value="CD">CD - Construction Documents</option>
            </select>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
            >
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Waiting for Approval">Waiting for Approval</option>
              <option value="Blocked">Blocked</option>
              <option value="Complete">Complete</option>
            </select>
            <textarea
              placeholder="Description (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58] resize-none"
              rows={2}
            />
          </div>
          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-[#FF6B58] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#FF7B68] transition-colors"
            >
              Create Task
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {tasks.map((task) => (
        <div
          key={task.id}
          className={`border-2 rounded-xl p-4 ${getStatusColor(task.status)} transition-all`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              <button
                onClick={() => {
                  const nextStatus =
                    task.status === 'Complete'
                      ? 'To Do'
                      : task.status === 'To Do'
                        ? 'In Progress'
                        : task.status === 'In Progress'
                          ? 'Waiting for Approval'
                          : 'Complete';
                  onTaskUpdate(task.id, nextStatus);
                }}
                className="mt-1 hover:scale-110 transition-transform"
              >
                {getStatusIcon(task.status)}
              </button>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h4 className="font-semibold text-gray-900">{task.title}</h4>
                  {isOverdue(task.due_date, task.status) && (
                    <span className="px-2 py-1 bg-red-600 text-white text-xs font-semibold rounded">
                      OVERDUE
                    </span>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                )}
                <div className="flex items-center space-x-3 mt-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPhaseColor(task.phase)}`}>
                    {task.phase}
                  </span>
                  <span className="text-xs font-medium text-gray-700">
                    {task.assigned_to}
                  </span>
                  {task.due_date && (
                    <span className={`text-xs font-medium ${isOverdue(task.due_date, task.status) ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Task</span>
        </button>
      )}

      {tasks.length === 0 && !showForm && (
        <p className="text-center text-gray-500 py-8">No tasks yet. Create one to get started.</p>
      )}
    </div>
  );
}
