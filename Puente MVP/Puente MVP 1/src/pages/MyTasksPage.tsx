import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckSquare, AlertTriangle, ListTodo, CalendarCheck, CalendarClock, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';
import type { Database } from '../lib/database.types';

type Task = Database['public']['Tables']['tasks']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

export function MyTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tRes, pRes] = await Promise.all([
        supabase.from('tasks').select('*').order('due_date', { ascending: true }),
        supabase.from('projects').select('*'),
      ]);
      if (tRes.data) setTasks(tRes.data);
      if (pRes.data) setProjects(pRes.data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string, projectId: string) => {
    const { error } = await supabase.from('tasks').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', taskId);
    if (error) { toast.error('Failed to update task'); return; }
    await supabase.from('activities').insert({ project_id: projectId, activity_type: 'task_updated', description: `updated task status to ${newStatus}`, user_name: user?.name ?? 'Unknown' });
    toast.success(`Task marked as ${newStatus}`);
    loadData();
  };

  const getProjectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'Unknown';
  const isOverdue = (d: string | null, s: string) => d && s !== 'Complete' && new Date(d) < new Date();
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 86400000);

  const overdue = tasks.filter((t) => isOverdue(t.due_date, t.status));
  const dueThisWeek = tasks.filter((t) => {
    if (!t.due_date || t.status === 'Complete') return false;
    const d = new Date(t.due_date);
    return d >= now && d <= weekFromNow;
  });
  const upcoming = tasks.filter((t) => {
    if (!t.due_date || t.status === 'Complete') return false;
    return new Date(t.due_date) > weekFromNow;
  });
  const completed = tasks.filter((t) => t.status === 'Complete');

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'In Progress': return 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      case 'Blocked': return 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400';
      case 'Waiting for Approval': return 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
      case 'To Do': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
      default: return 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400';
    }
  };

  const nextStatus = (s: string) => {
    switch (s) { case 'To Do': return 'In Progress'; case 'In Progress': return 'Waiting for Approval'; case 'Waiting for Approval': return 'Complete'; case 'Complete': return 'To Do'; default: return 'In Progress'; }
  };

  const renderSection = (title: string, items: Task[], headerColor: string, emptyMsg: string, icon: React.ElementType) => (
    <div>
      <div className="flex items-center space-x-2 mb-3">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
          headerColor.includes('red') ? 'bg-red-50 dark:bg-red-900/20' :
          headerColor.includes('amber') ? 'bg-amber-50 dark:bg-amber-900/20' :
          headerColor.includes('green') ? 'bg-green-50 dark:bg-green-900/20' :
          'bg-gray-100 dark:bg-gray-700'
        }`}>
          {(() => { const Icon = icon; return <Icon className={`w-3.5 h-3.5 ${headerColor}`} />; })()}
        </div>
        <h2 className={`text-sm font-semibold ${headerColor}`}>
          {title}
        </h2>
        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 py-4 pl-2 italic">{emptyMsg}</p>
      ) : (
        <div className="space-y-2">
          {items.map((task) => (
              <div key={task.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-3.5 card-hover flex items-center space-x-3 shadow-sm">
              <button
                onClick={() => handleStatusChange(task.id, nextStatus(task.status), task.project_id)}
                className="flex-shrink-0 hover:scale-110 transition-transform"
              >
                {task.status === 'Complete' ? (
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"><CheckSquare className="w-3 h-3 text-white" /></div>
                ) : isOverdue(task.due_date, task.status) ? (
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center"><AlertTriangle className="w-3 h-3 text-red-600" /></div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${task.status === 'Complete' ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                  {task.title}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <Link to={`/projects/${task.project_id}`} className="text-xs text-coral-500 hover:text-coral-600">{getProjectName(task.project_id)}</Link>
                    <span className="text-gray-300 dark:text-gray-600">·</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{task.assigned_to}</span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(task.status)}`}>{task.status}</span>
                {task.due_date && (
                  <span className={`text-xs ${isOverdue(task.due_date, task.status) ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                    {format(new Date(task.due_date), 'MMM d')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div><div className="skeleton h-8 w-48 mb-2" /><div className="skeleton h-4 w-64" /></div>
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tasks.length} tasks across {projects.length} projects</p>
      </div>

      {renderSection('Overdue', overdue, 'text-red-600', 'No overdue tasks — nice work!', AlertTriangle)}
      {renderSection('Due This Week', dueThisWeek, 'text-amber-600', 'Nothing due this week.', CalendarCheck)}
      {renderSection('Upcoming', upcoming, 'text-gray-700 dark:text-gray-300', 'No upcoming tasks.', CalendarClock)}
      {renderSection('Completed', completed, 'text-green-600', 'No completed tasks yet.', CheckCircle2)}
    </div>
  );
}
