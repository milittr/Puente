import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckSquare, AlertTriangle, ListTodo, CalendarCheck, CalendarClock, CheckCircle2, Search } from 'lucide-react';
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
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [showAllCompleted, setShowAllCompleted] = useState(false);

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
  const myTasks = tasks.filter((t) => {
    const userName = user?.name?.toLowerCase() ?? '';
    const matchesUser = !userName || t.assigned_to?.toLowerCase().includes(userName);
    const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchesProject = projectFilter === 'All' || t.project_id === projectFilter;
    return matchesUser && matchesSearch && matchesProject;
  });

  const isOverdue = (d: string | null, s: string) => d && s !== 'Complete' && new Date(d) < new Date();
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 86400000);

  const overdue = myTasks.filter((t) => isOverdue(t.due_date, t.status));
  const dueThisWeek = myTasks.filter((t) => {
    if (!t.due_date || t.status === 'Complete') return false;
    const d = new Date(t.due_date);
    return d >= now && d <= weekFromNow;
  });
  const upcoming = myTasks.filter((t) => {
    if (!t.due_date || t.status === 'Complete') return false;
    return new Date(t.due_date) > weekFromNow;
  });
  const completed = myTasks.filter((t) => t.status === 'Complete');

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'In Progress': return 'bg-orange-50 text-orange-800 border border-orange-200';
      case 'Blocked': return 'bg-red-50 text-red-700 border border-red-200';
      case 'Waiting for Approval': return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'To Do': return 'bg-stone-100 text-stone-600 border border-stone-200';
      default: return 'bg-green-50 text-green-700 border border-green-200';
    }
  };

  const nextStatus = (s: string) => {
    switch (s) { case 'To Do': return 'In Progress'; case 'In Progress': return 'Waiting for Approval'; case 'Waiting for Approval': return 'Complete'; case 'Complete': return 'To Do'; default: return 'In Progress'; }
  };

  const statusOptions = ['To Do', 'In Progress', 'Waiting for Approval', 'Complete', 'Blocked'];

  const renderSection = (title: string, items: Task[], headerColor: string, emptyMsg: string, icon: React.ElementType) => (
    <div>
      <div className="flex items-center space-x-2 mb-3">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
          headerColor.includes('red') ? 'bg-red-50' :
          headerColor.includes('amber') ? 'bg-amber-50' :
          headerColor.includes('green') ? 'bg-green-50' :
          headerColor.includes('orange') ? 'bg-orange-50' :
          'bg-stone-100'
        }`}>
          {(() => { const Icon = icon; return <Icon className={`w-3.5 h-3.5 ${headerColor}`} />; })()}
        </div>
        <h2 className={`text-sm font-medium ${headerColor}`}>
          {title}
        </h2>
        <span className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded-full text-xs font-mono tabular-nums">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-stone-400 py-4 pl-2 italic">{emptyMsg}</p>
      ) : (
        <div className="space-y-2">
          {items.map((task) => (
              <div key={task.id} className="bg-white rounded-lg border border-stone-200 px-3 py-2.5 card-hover flex items-center space-x-3">
              <button
                onClick={() => handleStatusChange(task.id, nextStatus(task.status), task.project_id)}
                className="flex-shrink-0 hover:scale-110 transition-transform"
              >
                {task.status === 'Complete' ? (
                  <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center"><CheckSquare className="w-3 h-3 text-white" /></div>
                ) : isOverdue(task.due_date, task.status) ? (
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center"><AlertTriangle className="w-3 h-3 text-red-700" /></div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-stone-300" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${task.status === 'Complete' ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                  {task.title}
                </p>
                {task.description && task.status !== 'Complete' && (
                  <p className="text-xs text-stone-400 mt-0.5 truncate">{task.description}</p>
                )}
                <div className="flex items-center space-x-2 mt-1">
                  <Link to={`/projects/${task.project_id}`} className="text-xs text-orange-800 hover:text-orange-900">{getProjectName(task.project_id)}</Link>
                    <span className="text-stone-300">·</span>
                    <span className="text-xs text-stone-500">{task.assigned_to}</span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value, task.project_id)}
                  className={`px-2 py-0.5 rounded-full text-xs font-medium outline-none cursor-pointer ${getStatusBadge(task.status)}`}
                >
                  {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {task.due_date && (() => {
                  const overdueDays = isOverdue(task.due_date, task.status) ? Math.ceil((Date.now() - new Date(task.due_date).getTime()) / 86400000) : 0;
                  return (
                    <span className={`font-mono text-xs whitespace-nowrap ${isOverdue(task.due_date, task.status) ? 'text-red-700 font-medium' : 'text-stone-500'}`}>
                      {overdueDays > 0 ? `${overdueDays}d overdue` : format(new Date(task.due_date), 'MMM d')}
                    </span>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <div><div className="animate-pulse bg-stone-200 h-8 w-48 mb-2 rounded" /><div className="animate-pulse bg-stone-200 h-4 w-64 rounded" /></div>
        {[...Array(5)].map((_, i) => <div key={i} className="animate-pulse bg-stone-100 border border-stone-200 h-16 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-stone-900 tracking-tight">My Tasks</h1>
        <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">{myTasks.length} tasks across {projects.length} projects</p>
      </div>

      {/* Search + Project filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="px-3 py-2 border border-stone-200 rounded-md text-sm bg-white text-stone-700 outline-none focus:ring-2 focus:ring-orange-800"
        >
          <option value="All">All Projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {renderSection('Overdue', overdue, 'text-red-700', 'No overdue tasks. Nice work!', AlertTriangle)}
      {renderSection('Due This Week', dueThisWeek, 'text-amber-700', 'Nothing due this week.', CalendarCheck)}
      {renderSection('Upcoming', upcoming, 'text-stone-700', 'No upcoming tasks.', CalendarClock)}
      {renderSection('Completed', showAllCompleted ? completed : completed.slice(0, 5), 'text-green-700', 'No completed tasks yet.', CheckCircle2)}
      {completed.length > 5 && !showAllCompleted && (
        <button onClick={() => setShowAllCompleted(true)} className="text-sm text-orange-800 hover:text-orange-900 font-medium">
          Show all {completed.length} completed tasks
        </button>
      )}
      {showAllCompleted && completed.length > 5 && (
        <button onClick={() => setShowAllCompleted(false)} className="text-sm text-stone-500 hover:text-stone-600 font-medium">
          Show fewer
        </button>
      )}
    </div>
  );
}
