import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, CheckCircle, Circle, AlertCircle, Clock, XCircle, CheckSquare, FileText, Users, MessageSquare, Pencil, Trash2, Save, X, Filter, Upload } from 'lucide-react';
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
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'approvals' | 'activity' | 'documents'>('tasks');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigned_to: '', due_date: '', phase: 'SD', status: 'To Do' });
  const [taskFormErrors, setTaskFormErrors] = useState<{ title?: boolean; assigned_to?: boolean }>({});
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', client_name: '', phase: '', budget: '' });
  const [taskFilter, setTaskFilter] = useState('All');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskForm, setEditTaskForm] = useState({ title: '', description: '', assigned_to: '', due_date: '', phase: '', status: '' });
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [approvalForm, setApprovalForm] = useState({ title: '', description: '', approver: '' });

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
    const errors: { title?: boolean; assigned_to?: boolean } = {};
    if (!taskForm.title.trim()) errors.title = true;
    if (!taskForm.assigned_to.trim()) errors.assigned_to = true;
    if (Object.keys(errors).length > 0) {
      setTaskFormErrors(errors);
      return;
    }
    setTaskFormErrors({});
    const { error } = await supabase.from('tasks').insert({ project_id: id!, ...taskForm, due_date: taskForm.due_date || null });
    if (error) { toast.error('Failed to create task: ' + error.message); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'task_created', description: `created task "${taskForm.title}"`, user_name: user?.name ?? 'Unknown' });
    setTaskForm({ title: '', description: '', assigned_to: '', due_date: '', phase: 'SD', status: 'To Do' });
    setShowTaskForm(false);
    toast.success('Task created');
    loadData();
  };

  const startEditingTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTaskForm({ title: task.title, description: task.description ?? '', assigned_to: task.assigned_to, due_date: task.due_date ?? '', phase: task.phase, status: task.status });
  };

  const handleSaveTask = async () => {
    if (!editingTaskId || !editTaskForm.title.trim()) { toast.error('Task title is required'); return; }
    const { error } = await supabase.from('tasks').update({
      title: editTaskForm.title.trim(),
      description: editTaskForm.description.trim() || null,
      assigned_to: editTaskForm.assigned_to.trim(),
      due_date: editTaskForm.due_date || null,
      phase: editTaskForm.phase,
      status: editTaskForm.status,
      updated_at: new Date().toISOString(),
    }).eq('id', editingTaskId);
    if (error) { toast.error('Failed to update task'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'task_updated', description: `edited task "${editTaskForm.title}"`, user_name: user?.name ?? 'Unknown' });
    setEditingTaskId(null);
    toast.success('Task updated');
    loadData();
  };

  const handleDeleteTask = async (taskId: string, taskTitle: string) => {
    if (!window.confirm(`Delete task "${taskTitle}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) { toast.error('Failed to delete task'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'task_updated', description: `deleted task "${taskTitle}"`, user_name: user?.name ?? 'Unknown' });
    toast.success('Task deleted');
    loadData();
  };

  const handleApprovalAction = async (approvalId: string, status: string) => {
    const { error } = await supabase.from('approvals').update({ status, approved_at: new Date().toISOString() }).eq('id', approvalId);
    if (error) { toast.error('Failed to update approval'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'approval_completed', description: `${status.toLowerCase()} an approval`, user_name: user?.name ?? 'Unknown' });
    toast.success(`Approval ${status.toLowerCase()}`);
    loadData();
  };

  const startEditing = () => {
    if (!project) return;
    setEditForm({ name: project.name, client_name: project.client_name, phase: project.phase, budget: project.budget ? String(project.budget) : '' });
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!editForm.name.trim() || !editForm.client_name.trim()) { toast.error('Name and client are required'); return; }
    const { error } = await supabase.from('projects').update({
      name: editForm.name.trim(),
      client_name: editForm.client_name.trim(),
      phase: editForm.phase,
      budget: editForm.budget ? parseFloat(editForm.budget) : null,
    }).eq('id', id!);
    if (error) { toast.error('Failed to update project'); return; }
    setEditing(false);
    toast.success('Project updated');
    loadData();
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this project and all its tasks, approvals, and activity? This cannot be undone.')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id!);
    if (error) { toast.error('Failed to delete project'); return; }
    toast.success('Project deleted');
    navigate('/projects');
  };

  const handleCreateApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvalForm.title.trim() || !approvalForm.approver.trim()) {
      toast.error('Title and approver are required');
      return;
    }
    const { error } = await supabase.from('approvals').insert({
      project_id: id!,
      title: approvalForm.title,
      description: approvalForm.description || null,
      approver: approvalForm.approver,
      status: 'Pending',
      requested_by: user?.name ?? 'Unknown',
    });
    if (error) { toast.error('Failed to create approval'); return; }
    await supabase.from('activities').insert({ project_id: id!, activity_type: 'approval_requested', description: `requested approval "${approvalForm.title}"`, user_name: user?.name ?? 'Unknown' });
    setApprovalForm({ title: '', description: '', approver: '' });
    setShowApprovalForm(false);
    toast.success('Approval requested');
    loadData();
  };

  const getPhaseColor = (p: string) => {
    switch (p) { case 'SD': return 'bg-stone-100 text-stone-700 border border-stone-200'; case 'DD': return 'bg-stone-200 text-stone-800 border border-stone-300'; case 'CD': return 'bg-orange-50 text-orange-800 border border-orange-200'; default: return 'bg-stone-100 text-stone-600 border border-stone-200'; }
  };

  const getStatusIcon = (s: string) => {
    switch (s) { case 'Complete': return <CheckCircle className="w-4 h-4 text-green-700" />; case 'Blocked': return <AlertCircle className="w-4 h-4 text-red-700" />; case 'Waiting for Approval': return <Clock className="w-4 h-4 text-amber-700" />; case 'In Progress': return <div className="w-4 h-4 rounded-full border-2 border-orange-800 border-t-transparent animate-spin" />; default: return <Circle className="w-4 h-4 text-stone-400" />; }
  };

  const getStatusBg = (s: string) => {
    switch (s) { case 'Complete': return 'border-l-green-600 bg-green-50/50'; case 'Blocked': return 'border-l-red-600 bg-red-50/50'; case 'Waiting for Approval': return 'border-l-amber-500 bg-amber-50/50'; case 'In Progress': return 'border-l-orange-800 bg-orange-50/50'; default: return 'border-l-stone-300'; }
  };

  const nextStatus = (s: string) => {
    switch (s) { case 'To Do': return 'In Progress'; case 'In Progress': return 'Waiting for Approval'; case 'Waiting for Approval': return 'Complete'; case 'Complete': return 'To Do'; default: return 'In Progress'; }
  };

  const statusOptions = ['To Do', 'In Progress', 'Waiting for Approval', 'Complete', 'Blocked'];

  const isOverdue = (d: string | null, s: string) => d && s !== 'Complete' && new Date(d) < new Date();

  const formatDueDate = (d: string | null, s: string) => {
    if (!d) return null;
    const due = new Date(d);
    const now = new Date();
    const diffDays = Math.round((due.getTime() - now.getTime()) / 86400000);
    if (s === 'Complete') return format(due, 'MMM d');
    if (diffDays < -1) return `${Math.abs(diffDays)}d overdue`;
    if (diffDays === -1) return 'Due yesterday';
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays <= 7) return `Due in ${diffDays}d`;
    return `Due ${format(due, 'MMM d')}`;
  };

  const formatRelativeTime = (ts: string) => {
    const mins = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) { case 'task_created': case 'task_updated': return <CheckSquare className="w-4 h-4 text-orange-800" />; case 'approval_requested': case 'approval_completed': return <FileText className="w-4 h-4 text-green-700" />; case 'comment_added': return <MessageSquare className="w-4 h-4 text-stone-600" />; default: return <Users className="w-4 h-4 text-stone-500" />; }
  };

  if (!project) {
    return (
      <div className="space-y-5">
        <div className="animate-pulse bg-stone-200 h-5 w-36 rounded" />
        <div className="animate-pulse bg-stone-100 border border-stone-200 h-44 rounded-lg" />
        <div className="animate-pulse bg-stone-200 h-10 w-80 rounded" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="animate-pulse bg-stone-100 border border-stone-200 h-20 rounded-lg" />)}
        </div>
      </div>
    );
  }

  const taskStats = [
    { label: 'Total', count: tasks.length, color: 'text-stone-900' },
    { label: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length, color: 'text-orange-800' },
    { label: 'Waiting', count: tasks.filter((t) => t.status === 'Waiting for Approval').length, color: 'text-amber-700' },
    { label: 'Overdue', count: tasks.filter((t) => isOverdue(t.due_date, t.status)).length, color: 'text-red-700' },
  ];

  const tabs = [
    { key: 'tasks' as const, label: 'Tasks', count: tasks.length },
    { key: 'approvals' as const, label: 'Approvals', count: approvals.length },
    { key: 'activity' as const, label: 'Activity', count: activities.length },
    { key: 'documents' as const, label: 'Documents', count: 0 },
  ];

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm">
        <Link to="/projects" className="text-stone-500 hover:text-stone-700 transition-colors flex items-center space-x-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Projects</span>
        </Link>
        <span className="text-stone-300">/</span>
        <span className="text-stone-900 font-medium truncate">{project.name}</span>
      </nav>

      {/* Project Header */}
      <div className="bg-white rounded-lg border border-stone-200 px-4 py-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="font-serif text-2xl w-full px-2 py-1 border border-stone-200 rounded-md outline-none focus:ring-2 focus:ring-orange-800 bg-white" />
                <div className="flex items-center flex-wrap gap-2">
                  <input value={editForm.client_name} onChange={(e) => setEditForm({ ...editForm, client_name: e.target.value })} placeholder="Client name" className="text-sm px-2 py-1 border border-stone-200 rounded-md outline-none focus:ring-2 focus:ring-orange-800 bg-white" />
                  <select value={editForm.phase} onChange={(e) => setEditForm({ ...editForm, phase: e.target.value })} className="text-sm px-2 py-1 border border-stone-200 rounded-md outline-none focus:ring-2 focus:ring-orange-800 bg-white text-stone-700">
                    <option value="SD">SD</option><option value="DD">DD</option><option value="CD">CD</option><option value="CA">CA</option>
                  </select>
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono">$</span>
                    <input type="number" value={editForm.budget} onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })} placeholder="Budget" className="text-sm pl-6 pr-2 py-1 w-32 border border-stone-200 rounded-md outline-none focus:ring-2 focus:ring-orange-800 bg-white font-mono" />
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={handleSaveEdit} className="px-3 py-1.5 bg-orange-800 text-white rounded-md text-xs font-medium hover:bg-orange-900 transition-colors flex items-center space-x-1"><Save className="w-3.5 h-3.5" /><span>Save</span></button>
                  <button onClick={() => setEditing(false)} className="px-3 py-1.5 border border-stone-200 rounded-md text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors flex items-center space-x-1"><X className="w-3.5 h-3.5" /><span>Cancel</span></button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="font-serif text-2xl text-stone-900 tracking-tight">{project.name}</h1>
                <div className="flex items-center space-x-3 mt-2">
                  <span className="text-sm text-stone-500">{project.client_name}</span>
                  <span className="text-stone-300">·</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPhaseColor(project.phase)}`}>{project.phase} Phase</span>
                  <span className="text-stone-300">·</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${project.status === 'Active' ? 'bg-orange-50 text-orange-800 border border-orange-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>{project.status}</span>
                  {project.budget && (
                    <>
                      <span className="text-stone-300">·</span>
                      <span className="font-mono text-sm text-stone-500 tabular-nums">${(project.budget / 1000000).toFixed(1)}M budget</span>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
          {!editing && (
            <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
              <button onClick={startEditing} className="p-2 rounded-md text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors" title="Edit project"><Pencil className="w-4 h-4" /></button>
              <button onClick={handleDelete} className="p-2 rounded-md text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete project"><Trash2 className="w-4 h-4" /></button>
            </div>
          )}
        </div>

        {/* Mini stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {taskStats.map((s) => (
            <div key={s.label} className="bg-stone-50 rounded-lg px-3 py-2">
              <p className={`font-mono text-xl tabular-nums ${s.color}`}>{s.count}</p>
              <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 border-b border-stone-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? 'border-orange-800 text-orange-800'
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === tab.key ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <div className="flex items-center bg-stone-100 rounded-md p-0.5">
                {['All', ...statusOptions].map((s) => (
                  <button key={s} onClick={() => setTaskFilter(s)} className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${taskFilter === s ? 'bg-white text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}>{s}</button>
                ))}
              </div>
            </div>
            <button onClick={() => setShowTaskForm(!showTaskForm)} className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors flex items-center space-x-2">
              <Plus className="w-4 h-4" /><span>Add Task</span>
            </button>
          </div>

          {showTaskForm && (
            <form onSubmit={handleCreateTask} className="bg-white rounded-lg border border-orange-200 px-4 py-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                <div className="col-span-2">
                  <input type="text" placeholder="Task title" value={taskForm.title} onChange={(e) => { setTaskForm({ ...taskForm, title: e.target.value }); setTaskFormErrors((p) => ({ ...p, title: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${taskFormErrors.title ? 'border-red-500' : 'border-stone-200'}`} />
                  {taskFormErrors.title && <p className="text-xs text-red-600 mt-1">Task title is required</p>}
                </div>
                <div>
                  <input type="text" placeholder="Assigned to" value={taskForm.assigned_to} onChange={(e) => { setTaskForm({ ...taskForm, assigned_to: e.target.value }); setTaskFormErrors((p) => ({ ...p, assigned_to: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${taskFormErrors.assigned_to ? 'border-red-500' : 'border-stone-200'}`} />
                  {taskFormErrors.assigned_to && <p className="text-xs text-red-600 mt-1">Assignee is required</p>}
                </div>
                <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white" />
                <select value={taskForm.phase} onChange={(e) => setTaskForm({ ...taskForm, phase: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white text-stone-700">
                  <option value="SD">SD</option><option value="DD">DD</option><option value="CD">CD</option>
                </select>
                <textarea placeholder="Description (optional)" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="col-span-2 px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 resize-none" rows={2} />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Create</button>
                <button type="button" onClick={() => setShowTaskForm(false)} className="px-4 py-2 border border-stone-200 rounded-md text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">Cancel</button>
              </div>
            </form>
          )}

          {tasks.filter((t) => taskFilter === 'All' || t.status === taskFilter).map((task) => (
            <div key={task.id} className={`bg-white rounded-lg border border-stone-200 border-l-4 ${getStatusBg(task.status)} px-4 py-3 card-hover`}>
              {editingTaskId === task.id ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={editTaskForm.title} onChange={(e) => setEditTaskForm({ ...editTaskForm, title: e.target.value })} placeholder="Task title" className="col-span-2 px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="text" value={editTaskForm.assigned_to} onChange={(e) => setEditTaskForm({ ...editTaskForm, assigned_to: e.target.value })} placeholder="Assigned to" className="px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="date" value={editTaskForm.due_date} onChange={(e) => setEditTaskForm({ ...editTaskForm, due_date: e.target.value })} className="px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <select value={editTaskForm.phase} onChange={(e) => setEditTaskForm({ ...editTaskForm, phase: e.target.value })} className="px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white text-stone-700">
                      <option value="SD">SD</option><option value="DD">DD</option><option value="CD">CD</option>
                    </select>
                    <select value={editTaskForm.status} onChange={(e) => setEditTaskForm({ ...editTaskForm, status: e.target.value })} className="px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white text-stone-700">
                      {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <textarea value={editTaskForm.description} onChange={(e) => setEditTaskForm({ ...editTaskForm, description: e.target.value })} placeholder="Description (optional)" className="col-span-2 px-3 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white resize-none" rows={2} />
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={handleSaveTask} className="px-3 py-1.5 bg-orange-800 text-white rounded-md text-xs font-medium hover:bg-orange-900 transition-colors flex items-center space-x-1"><Save className="w-3.5 h-3.5" /><span>Save</span></button>
                    <button onClick={() => setEditingTaskId(null)} className="px-3 py-1.5 border border-stone-200 rounded-md text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors flex items-center space-x-1"><X className="w-3.5 h-3.5" /><span>Cancel</span></button>
                  </div>
                </div>
              ) : (
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <button onClick={() => handleTaskStatusChange(task.id, nextStatus(task.status))} className="mt-0.5 hover:scale-110 transition-transform" title={`Click to change to ${nextStatus(task.status)}`}>
                    {getStatusIcon(task.status)}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-stone-900">{task.title}</h4>
                      {isOverdue(task.due_date, task.status) && (
                        <span className="px-1.5 py-0.5 bg-red-700 text-white text-xs font-medium rounded">OVERDUE</span>
                      )}
                    </div>
                    {task.description && <p className="text-xs text-stone-500 mt-1">{task.description}</p>}
                    <div className="flex items-center space-x-3 mt-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPhaseColor(task.phase)}`}>{task.phase}</span>
                      <span className="text-xs text-stone-500">{task.assigned_to}</span>
                      {task.due_date && (
                        <span className={`font-mono text-xs ${isOverdue(task.due_date, task.status) ? 'text-red-700 font-medium' : 'text-stone-500'}`}>
                          {formatDueDate(task.due_date, task.status)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <button onClick={() => startEditingTask(task)} className="p-1.5 rounded-md text-stone-400 hover:text-orange-800 hover:bg-orange-50 transition-colors" title="Edit task"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDeleteTask(task.id, task.title)} className="p-1.5 rounded-md text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete task"><Trash2 className="w-3.5 h-3.5" /></button>
                  <select
                    value={task.status}
                    onChange={(e) => handleTaskStatusChange(task.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-md border border-stone-200 bg-white text-stone-700 outline-none cursor-pointer"
                  >
                    {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              )}
            </div>
          ))}

          {tasks.length === 0 && (
            <div className="text-center py-12">
              <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
                <CheckSquare className="w-7 h-7 text-stone-300" />
              </div>
              <h3 className="font-serif text-lg text-stone-900">No tasks yet</h3>
              <p className="text-sm text-stone-500 mt-1">Create your first task to get started.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => setShowApprovalForm(!showApprovalForm)} className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors flex items-center space-x-2">
              <Plus className="w-4 h-4" /><span>Request Approval</span>
            </button>
          </div>

          {showApprovalForm && (
            <form onSubmit={handleCreateApproval} className="bg-white rounded-lg border border-orange-200 px-4 py-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                <input type="text" placeholder="Approval title" value={approvalForm.title} onChange={(e) => setApprovalForm({ ...approvalForm, title: e.target.value })} className="col-span-2 px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white placeholder-stone-400" />
                <input type="text" placeholder="Approver name" value={approvalForm.approver} onChange={(e) => setApprovalForm({ ...approvalForm, approver: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white placeholder-stone-400" />
                <textarea placeholder="Description (optional)" value={approvalForm.description} onChange={(e) => setApprovalForm({ ...approvalForm, description: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white placeholder-stone-400 resize-none" rows={1} />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Submit</button>
                <button type="button" onClick={() => setShowApprovalForm(false)} className="px-4 py-2 border border-stone-200 rounded-md text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">Cancel</button>
              </div>
            </form>
          )}

          {approvals.map((a) => (
            <div key={a.id} className={`bg-white rounded-lg border border-stone-200 border-l-4 px-4 py-3 card-hover ${
              a.status === 'Approved' ? 'border-l-green-600' : a.status === 'Rejected' ? 'border-l-red-600' : 'border-l-amber-500'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {a.status === 'Approved' ? <CheckCircle className="w-4 h-4 text-green-700 mt-0.5" /> :
                   a.status === 'Rejected' ? <XCircle className="w-4 h-4 text-red-700 mt-0.5" /> :
                   <Clock className="w-4 h-4 text-amber-700 mt-0.5" />}
                  <div>
                    <h4 className="text-sm font-medium text-stone-900">{a.title}</h4>
                    {a.description && <p className="text-xs text-stone-500 mt-1">{a.description}</p>}
                    <div className="flex items-center space-x-3 mt-2">
                      <span className="text-xs text-stone-500">Approver: {a.approver}</span>
                      {a.approved_at && <span className="font-mono text-xs text-stone-400 uppercase">{format(new Date(a.approved_at), 'MMM d, yyyy')}</span>}
                    </div>
                  </div>
                </div>
                {a.status === 'Pending' && (
                  <div className="flex space-x-2 ml-4">
                    <button onClick={() => handleApprovalAction(a.id, 'Approved')} className="px-3 py-1.5 bg-green-700 text-white rounded-md text-xs font-medium hover:bg-green-800 transition-colors">Approve</button>
                    <button onClick={() => handleApprovalAction(a.id, 'Rejected')} className="px-3 py-1.5 bg-red-700 text-white rounded-md text-xs font-medium hover:bg-red-800 transition-colors">Reject</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {approvals.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <h3 className="font-serif text-lg text-stone-900">No approvals yet</h3>
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white rounded-lg border border-stone-200 divide-y divide-stone-100 overflow-hidden">
          {activities.map((a) => (
            <div key={a.id} className="flex items-start space-x-3 px-4 py-3 hover:bg-stone-50 transition-colors">
              {getActivityIcon(a.activity_type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-stone-700">
                  <span className="font-medium text-stone-900">{a.user_name}</span> {a.description}
                </p>
                <p className="font-mono text-xs text-stone-400 uppercase mt-0.5">{formatRelativeTime(a.created_at)}</p>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <h3 className="font-serif text-lg text-stone-900">No activity yet</h3>
            </div>
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-stone-200 px-4 py-4">
            <div className="border-2 border-dashed border-stone-300 rounded-lg p-5 text-center">
              <Upload className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-700">Drag and drop files here</p>
              <p className="text-xs text-stone-400 mt-1">PDF, DWG, images up to 50MB</p>
              <button onClick={() => toast('Upload feature coming soon')} className="mt-3 bg-orange-800 text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Browse Files</button>
            </div>
          </div>

          {/* Mock project documents */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { name: `${project.name} - Floor Plan Rev3.pdf`, size: '4.2 MB', type: 'PDF', date: 'Dec 8' },
              { name: `${project.name} - Material Schedule.xlsx`, size: '1.8 MB', type: 'Spreadsheet', date: 'Dec 5' },
              { name: 'Lighting Layout - ${project.phase}.dwg', size: '12.1 MB', type: 'DWG', date: 'Dec 3' },
              { name: `Finish Board Photo.jpg`, size: '3.5 MB', type: 'Image', date: 'Nov 28' },
            ].map((doc) => (
              <div key={doc.name} className="bg-white rounded-lg border border-stone-200 px-3 py-2.5 flex items-center space-x-3 hover:border-orange-300 transition-colors cursor-pointer">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${doc.type === 'PDF' ? 'bg-red-50' : doc.type === 'Image' ? 'bg-stone-100' : doc.type === 'DWG' ? 'bg-orange-50' : 'bg-green-50'}`}>
                  <FileText className={`w-5 h-5 ${doc.type === 'PDF' ? 'text-red-600' : doc.type === 'Image' ? 'text-stone-600' : doc.type === 'DWG' ? 'text-orange-800' : 'text-green-700'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-stone-900 truncate">{doc.name}</p>
                  <p className="font-mono text-xs text-stone-400 uppercase">{doc.size} · {doc.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
