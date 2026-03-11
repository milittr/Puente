import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FolderKanban, AlertTriangle, Clock, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', client_name: '', phase: 'SD', budget: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pRes, tRes, aRes] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*'),
        supabase.from('approvals').select('*'),
      ]);
      if (pRes.data) setProjects(pRes.data);
      if (tRes.data) setTasks(tRes.data);
      if (aRes.data) setApprovals(aRes.data);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.client_name) return;
    const { error } = await supabase.from('projects').insert({
      name: formData.name,
      client_name: formData.client_name,
      phase: formData.phase,
      status: 'Active',
      budget: formData.budget ? parseFloat(formData.budget) : null,
    });
    if (error) {
      console.error('Insert error:', error);
      toast.error('Failed to create project: ' + error.message);
      return;
    }
    setFormData({ name: '', client_name: '', phase: 'SD', budget: '' });
    setShowForm(false);
    toast.success('Project created');
    loadData();
  };

  const getStats = (pid: string) => {
    const pTasks = tasks.filter((t) => t.project_id === pid);
    const overdue = pTasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'Complete').length;
    const pending = approvals.filter((a) => a.project_id === pid && a.status === 'Pending').length;
    return { taskCount: pTasks.length, overdue, pending };
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'SD': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400';
      case 'DD': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      case 'CD': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
      case 'CA': return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400';
      case 'On Hold': return 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
      case 'Completed': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  };

  const filters = ['All', 'Active', 'On Hold', 'Completed'];

  const filtered = projects.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.client_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatBudget = (b: number | null) => {
    if (!b) return '—';
    if (b >= 1000000) return `$${(b / 1000000).toFixed(1)}M`;
    if (b >= 1000) return `$${(b / 1000).toFixed(0)}K`;
    return `$${b}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><div className="skeleton h-8 w-48 mb-2" /><div className="skeleton h-4 w-32" /></div>
          <div className="skeleton h-10 w-32 rounded-lg" />
        </div>
        <div className="skeleton h-10 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{projects.length} projects total</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-coral-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-coral-600 transition-all flex items-center space-x-2 shadow-sm shadow-coral-200 btn-press"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:space-x-4">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none bg-white dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
          />
        </div>
        <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                statusFilter === f ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* New Project Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Create New Project</h3>
          <form onSubmit={handleCreate}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <input type="text" placeholder="Project name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400" required />
              <input type="text" placeholder="Client name" value={formData.client_name} onChange={(e) => setFormData({ ...formData, client_name: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400" required />
              <select value={formData.phase} onChange={(e) => setFormData({ ...formData, phase: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white">
                <option value="SD">SD — Schematic Design</option>
                <option value="DD">DD — Design Development</option>
                <option value="CD">CD — Construction Documents</option>
              </select>
              <input type="number" placeholder="Budget (optional)" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none dark:bg-gray-700 dark:text-white dark:placeholder-gray-400" />
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition-colors">Create Project</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
        {filtered.map((project) => {
          const stats = getStats(project.id);
          return (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 card-hover group shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1 mr-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-coral-600 dark:group-hover:text-coral-400 transition-colors truncate">
                    {project.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{project.client_name}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getPhaseColor(project.phase)}`}>
                  {project.phase}
                </span>
              </div>

              <div className="flex items-center space-x-2 mb-4">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                {project.budget && (
                  <span className="text-xs text-gray-500 flex items-center">
                    <DollarSign className="w-3 h-3 mr-0.5" />
                    {formatBudget(project.budget)}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-1.5 text-xs text-gray-500">
                  <FolderKanban className="w-3.5 h-3.5" />
                  <span>{stats.taskCount} tasks</span>
                </div>
                {stats.overdue > 0 && (
                  <div className="flex items-center space-x-1.5 text-xs text-red-600 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{stats.overdue} overdue</span>
                  </div>
                )}
                {stats.pending > 0 && (
                  <div className="flex items-center space-x-1.5 text-xs text-amber-600 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{stats.pending} pending</span>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-8 h-8 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">No projects found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
}
