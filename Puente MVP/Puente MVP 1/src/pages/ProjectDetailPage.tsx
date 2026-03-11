import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, CheckCircle, Circle, AlertCircle, Clock, XCircle, CheckSquare, FileText, Users, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];
type Activity = Database['public']['Tables']['activities']['Row'];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'approvals' | 'activity' | 'documents'>('tasks');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigned_to: '', due_date: '', phase: 'SD', status: 'To Do' });

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [pRes, tRes, aRes, actRes] = await Promise.all([
        supabase.from('projects').select('*').eq('id', id!).maybeSingle(),
        supabase.from('tasks').select('*').eq('project_id', id!).order('created_at', { ascending: false }),
        supabase.from('approvals').select('*').eq('project_id', id!).order('created_at', { ascending: false }),
        supabase.from('activities').select('*').eq('project_id', id!).order('created_at', { ascending: false }),
      ]);
      if (pRes.data) setProject(pRes.data);
      if (tRes.data) setTasks(tRes.data);
      if (aRes.data) setApprovals(aRes.data);
      if (actRes.data) setActivities(actRes.data);
    } catch {
      toast.error('Failed to load project');
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: string) => {
    const { error } = await supabase.from('tasks').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', taskId);
    if (error) { toast.error('Failed to update task'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'task_updated', description: `updated task status to ${newStatus}`, user_name: user?.name ?? 'Unknown' });
    toast.success(`Task marked as ${newStatus}`);
    loadData();
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.assigned_to) return;
    const { error } = await supabase.from('tasks').insert({ project_id: id!, ...taskForm, due_date: taskForm.due_date || null });
    if (error) { toast.error('Failed to create task: ' + error.message); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'task_created', description: `created task "${taskForm.title}"`, user_name: user?.name ?? 'Unknown' });
    setTaskForm({ title: '', description: '', assigned_to: '', due_date: '', phase: 'SD', status: 'To Do' });
    setShowTaskForm(false);
    toast.success('Task created');
    loadData();
  };

  const handleApprovalAction = async (approvalId: string, status: string) => {
    const { error } = await supabase.from('approvals').update({ status, approved_at: new Date().toISOString() }).eq('id', approvalId);
    if (error) { toast.error('Failed to update approval'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'approval_completed', description: `${status.toLowerCase()} an approval`, user_name: user?.name ?? 'Unknown' });
    toast.success(`Approval ${status.toLowerCase()}`);
    loadData();
  };

  const getPhaseColor = (p: string) => {
    switch (p) { case 'SD': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'; case 'DD': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'; case 'CD': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'; default: return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'; }
  };

  const getStatusIcon = (s: string) => {
    switch (s) { case 'Complete': return <CheckCircle className="w-4 h-4 text-green-600" />; case 'Blocked': return <AlertCircle className="w-4 h-4 text-red-600" />; case 'Waiting for Approval': return <Clock className="w-4 h-4 text-amber-600" />; case 'In Progress': return <div className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />; default: return <Circle className="w-4 h-4 text-gray-400" />; }
  };

  const getStatusBg = (s: string) => {
    switch (s) { case 'Complete': return 'border-l-green-500 bg-green-50/50 dark:bg-green-900/20'; case 'Blocked': return 'border-l-red-500 bg-red-50/50 dark:bg-red-900/20'; case 'Waiting for Approval': return 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-900/20'; case 'In Progress': return 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-900/20'; default: return 'border-l-gray-300 dark:border-l-gray-600'; }
  };

  const nextStatus = (s: string) => {
    switch (s) { case 'To Do': return 'In Progress'; case 'In Progress': return 'Waiting for Approval'; case 'Waiting for Approval': return 'Complete'; case 'Complete': return 'To Do'; default: return 'In Progress'; }
  };

  const isOverdue = (d: string | null, s: string) => d && s !== 'Complete' && new Date(d) < new Date();

  const formatRelativeTime = (ts: string) => {
    const mins = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) { case 'task_created': case 'task_updated': return <CheckSquare className="w-4 h-4 text-blue-500" />; case 'approval_requested': case 'approval_completed': return <FileText className="w-4 h-4 text-green-500" />; case 'comment_added': return <MessageSquare className="w-4 h-4 text-purple-500" />; default: return <Users className="w-4 h-4 text-gray-500" />; }
  };

  if (!project) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-5 w-36" />
        <div className="skeleton h-48 rounded-xl" />
        <div className="skeleton h-10 w-80" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20" />)}
        </div>
      </div>
    );
  }

  const taskStats = [
    { label: 'Total', count: tasks.length, color: 'text-gray-900 dark:text-white' },
    { label: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length, color: 'text-blue-600' },
    { label: 'Waiting', count: tasks.filter((t) => t.status === 'Waiting for Approval').length, color: 'text-amber-600' },
    { label: 'Overdue', count: tasks.filter((t) => isOverdue(t.due_date, t.status)).length, color: 'text-red-600' },
  ];

  const tabs = [
    { key: 'tasks' as const, label: 'Tasks', count: tasks.length },
    { key: 'approvals' as const, label: 'Approvals', count: approvals.length },
    { key: 'activity' as const, label: 'Activity', count: activities.length },
    { key: 'documents' as const, label: 'Documents', count: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm">
        <Link to="/projects" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors flex items-center space-x-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Projects</span>
        </Link>
        <span className="text-gray-300 dark:text-gray-600">/</span>
        <span className="text-gray-900 dark:text-white font-medium truncate">{project.name}</span>
      </nav>

      {/* Project Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
            <div className="flex items-center space-x-3 mt-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">{project.client_name}</span>
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPhaseColor(project.phase)}`}>{project.phase} Phase</span>
              <span className="text-gray-300">·</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${project.status === 'Active' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{project.status}</span>
              {project.budget && (
                <>
                  <span className="text-gray-300 dark:text-gray-600">·</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">${(project.budget / 1000000).toFixed(1)}M budget</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mini stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 stagger-children">
          {taskStats.map((s) => (
            <div key={s.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl px-4 py-3">
              <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 border-b border-gray-200 dark:border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? 'border-coral-500 text-coral-600 dark:text-coral-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === tab.key ? 'bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => setShowTaskForm(!showTaskForm)} className="bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition-all flex items-center space-x-2 shadow-sm shadow-coral-200 btn-press">
              <Plus className="w-4 h-4" /><span>Add Task</span>
            </button>
          </div>

          {showTaskForm && (
            <form onSubmit={handleCreateTask} className="bg-white dark:bg-gray-800 rounded-2xl border border-coral-200 dark:border-coral-800 p-5 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <input type="text" placeholder="Task title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="col-span-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400" required />
                <input type="text" placeholder="Assigned to" value={taskForm.assigned_to} onChange={(e) => setTaskForm({ ...taskForm, assigned_to: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400" required />
                <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white" />
                <select value={taskForm.phase} onChange={(e) => setTaskForm({ ...taskForm, phase: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white">
                  <option value="SD">SD</option><option value="DD">DD</option><option value="CD">CD</option>
                </select>
                <textarea placeholder="Description (optional)" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="col-span-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 resize-none" rows={2} />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition-colors">Create</button>
                <button type="button" onClick={() => setShowTaskForm(false)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
              </div>
            </form>
          )}

          {tasks.map((task) => (
            <div key={task.id} className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 border-l-4 ${getStatusBg(task.status)} p-4 card-hover shadow-sm`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <button onClick={() => handleTaskStatusChange(task.id, nextStatus(task.status))} className="mt-0.5 hover:scale-110 transition-transform">
                    {getStatusIcon(task.status)}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{task.title}</h4>
                      {isOverdue(task.due_date, task.status) && (
                        <span className="px-1.5 py-0.5 bg-red-600 text-white text-xs font-medium rounded">OVERDUE</span>
                      )}
                    </div>
                    {task.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{task.description}</p>}
                    <div className="flex items-center space-x-3 mt-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPhaseColor(task.phase)}`}>{task.phase}</span>
                      <span className="text-xs text-gray-500">{task.assigned_to}</span>
                      {task.due_date && (
                        <span className={`text-xs ${isOverdue(task.due_date, task.status) ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                          Due {format(new Date(task.due_date), 'MMM d')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {tasks.length === 0 && (
            <div className="text-center py-16">
              <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
                <CheckSquare className="w-7 h-7 text-gray-300 dark:text-gray-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">No tasks yet</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Create your first task to get started.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="space-y-3">
          {approvals.map((a) => (
            <div key={a.id} className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 border-l-4 p-4 card-hover shadow-sm ${
              a.status === 'Approved' ? 'border-l-green-500' : a.status === 'Rejected' ? 'border-l-red-500' : 'border-l-amber-500'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {a.status === 'Approved' ? <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" /> :
                   a.status === 'Rejected' ? <XCircle className="w-4 h-4 text-red-600 mt-0.5" /> :
                   <Clock className="w-4 h-4 text-amber-600 mt-0.5" />}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{a.title}</h4>
                    {a.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{a.description}</p>}
                    <div className="flex items-center space-x-3 mt-2">
                      <span className="text-xs text-gray-500">Approver: {a.approver}</span>
                      {a.approved_at && <span className="text-xs text-gray-400">{format(new Date(a.approved_at), 'MMM d, yyyy')}</span>}
                    </div>
                  </div>
                </div>
                {a.status === 'Pending' && (
                  <div className="flex space-x-2 ml-4">
                    <button onClick={() => handleApprovalAction(a.id, 'Approved')} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors">Approve</button>
                    <button onClick={() => handleApprovalAction(a.id, 'Rejected')} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors">Reject</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {approvals.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">No approvals yet</h3>
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 shadow-sm overflow-hidden">
          {activities.map((a) => (
            <div key={a.id} className="flex items-start space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              {getActivityIcon(a.activity_type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium text-gray-900 dark:text-white">{a.user_name}</span> {a.description}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{formatRelativeTime(a.created_at)}</p>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">No activity yet</h3>
            </div>
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 shadow-sm">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-12 text-center">
            <FileText className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Upload project files</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Drag and drop PDFs, drawings, or images here</p>
            <button className="mt-4 bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition-colors">
              Browse Files
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
