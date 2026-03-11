import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FolderKanban, AlertTriangle, Clock, DollarSign, ArrowUpDown, ChevronRight, LayoutGrid, List, CalendarDays } from 'lucide-react';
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
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'budget'>('newest');
  const [formData, setFormData] = useState({ name: '', client_name: '', phase: 'SD', budget: '' });
  const [formErrors, setFormErrors] = useState<{ name?: boolean; client_name?: boolean }>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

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
    const errors: { name?: boolean; client_name?: boolean } = {};
    if (!formData.name.trim()) errors.name = true;
    if (!formData.client_name.trim()) errors.client_name = true;
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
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
    const completed = pTasks.filter((t) => t.status === 'Complete').length;
    const overdue = pTasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'Complete').length;
    const pending = approvals.filter((a) => a.project_id === pid && a.status === 'Pending').length;
    return { taskCount: pTasks.length, completed, overdue, pending };
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'SD': return 'bg-stone-100 text-stone-700 border border-stone-200';
      case 'DD': return 'bg-stone-200 text-stone-800 border border-stone-300';
      case 'CD': return 'bg-orange-50 text-orange-800 border border-orange-200';
      case 'CA': return 'bg-amber-50 text-amber-800 border border-amber-200';
      default: return 'bg-stone-100 text-stone-600 border border-stone-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-orange-50 text-orange-800 border border-orange-200';
      case 'On Hold': return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'Completed': return 'bg-stone-100 text-stone-700 border border-stone-200';
      default: return 'bg-stone-100 text-stone-600 border border-stone-200';
    }
  };

  const filters = ['All', 'Active', 'On Hold', 'Completed'];

  const phaseFullName: Record<string, string> = {
    SD: 'Schematic Design',
    DD: 'Design Development',
    CD: 'Construction Documents',
    CA: 'Contract Administration',
  };

  const filtered = projects.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.client_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'budget') return (b.budget ?? 0) - (a.budget ?? 0);
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const formatBudget = (b: number | null) => {
    if (!b) return '-';
    if (b >= 1000000) return `$${(b / 1000000).toFixed(1)}M`;
    if (b >= 1000) return `$${(b / 1000).toFixed(0)}K`;
    return `$${b}`;
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div><div className="animate-pulse bg-stone-200 h-8 w-48 mb-2 rounded" /><div className="animate-pulse bg-stone-200 h-4 w-32 rounded" /></div>
          <div className="animate-pulse bg-stone-200 h-10 w-32 rounded-md" />
        </div>
        <div className="animate-pulse bg-stone-200 h-10 w-72 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="animate-pulse bg-stone-100 border border-stone-200 h-44 rounded-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Projects</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">{projects.length} projects total</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:space-x-4">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400"
          />
        </div>
        <div className="flex items-center bg-stone-100 rounded-md p-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                statusFilter === f ? 'bg-white text-stone-900' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center space-x-1">
          <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="text-xs bg-transparent border-none text-stone-500 focus:ring-0 outline-none cursor-pointer pr-6"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A-Z</option>
            <option value="budget">Budget high-low</option>
          </select>
        </div>
        <div className="flex items-center bg-stone-100 rounded-md p-0.5">
          <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded transition-colors ${viewMode === 'grid' ? 'bg-white text-stone-900' : 'text-stone-400 hover:text-stone-600'}`} title="Grid view"><LayoutGrid className="w-3.5 h-3.5" /></button>
          <button onClick={() => setViewMode('list')} className={`p-1.5 rounded transition-colors ${viewMode === 'list' ? 'bg-white text-stone-900' : 'text-stone-400 hover:text-stone-600'}`} title="List view"><List className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* New Project Form */}
      {showForm && (
        <div className="bg-white rounded-lg border border-stone-200 px-4 py-3">
          <h3 className="font-serif text-lg text-stone-900 mb-3">Create New Project</h3>
          <form onSubmit={handleCreate}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <input type="text" placeholder="Project name" value={formData.name} onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setFormErrors((p) => ({ ...p, name: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${formErrors.name ? 'border-red-500' : 'border-stone-200'}`} />
                {formErrors.name && <p className="text-xs text-red-600 mt-1">Project name is required</p>}
              </div>
              <div>
                <input type="text" placeholder="Client name" value={formData.client_name} onChange={(e) => { setFormData({ ...formData, client_name: e.target.value }); setFormErrors((p) => ({ ...p, client_name: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${formErrors.client_name ? 'border-red-500' : 'border-stone-200'}`} />
                {formErrors.client_name && <p className="text-xs text-red-600 mt-1">Client name is required</p>}
              </div>
              <select value={formData.phase} onChange={(e) => setFormData({ ...formData, phase: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white text-stone-700">
                <option value="SD">SD - Schematic Design</option>
                <option value="DD">DD - Design Development</option>
                <option value="CD">CD - Construction Documents</option>
              </select>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono">$</span>
                <input type="number" placeholder="Budget (optional)" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} className="w-full pl-7 pr-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 font-mono" min="0" step="1000" />
              </div>
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Create Project</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-stone-200 rounded-md text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Project Grid / List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
        {filtered.map((project) => {
          const stats = getStats(project.id);
          return viewMode === 'list' ? (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="bg-white rounded-lg border border-stone-200 px-4 py-3 card-hover group flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-stone-900 group-hover:text-orange-800 transition-colors truncate">{project.name}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getPhaseColor(project.phase)}`}>{project.phase}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>{project.status}</span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">{project.client_name}</p>
              </div>
              {stats.taskCount > 0 && (
                <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500 flex-shrink-0">
                  <span className="font-mono tabular-nums">{stats.completed}/{stats.taskCount}</span>
                  <div className="w-20 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-800 rounded-full" style={{ width: `${(stats.completed / stats.taskCount) * 100}%` }} />
                  </div>
                </div>
              )}
              {project.budget && <span className="hidden md:block font-mono text-xs text-stone-500 tabular-nums flex-shrink-0">{formatBudget(project.budget)}</span>}
              <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-orange-800 transition-colors flex-shrink-0" />
            </Link>
          ) : (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="bg-white rounded-lg border border-stone-200 px-4 py-3 card-hover group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1 mr-2">
                  <h3 className="text-sm font-medium text-stone-900 group-hover:text-orange-800 transition-colors truncate">
                    {project.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5 truncate">{project.client_name}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getPhaseColor(project.phase)}`}
                  title={phaseFullName[project.phase] ?? project.phase}
                >
                  {project.phase}
                </span>
              </div>

              <div className="flex items-center space-x-2 mb-3">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                {project.budget && (
                  <span className="font-mono text-xs text-stone-500 tabular-nums flex items-center">
                    <DollarSign className="w-3 h-3 mr-0.5" />
                    {formatBudget(project.budget)}
                  </span>
                )}
                <span className="font-mono text-xs text-stone-400 uppercase flex items-center">
                  <CalendarDays className="w-3 h-3 mr-0.5" />
                  {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>

              {/* Progress bar */}
              {stats.taskCount > 0 && (
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs text-stone-500 tabular-nums">{stats.completed}/{stats.taskCount} tasks</span>
                    <span className="font-mono text-xs font-medium text-stone-600 tabular-nums">{Math.round((stats.completed / stats.taskCount) * 100)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-800 rounded-full transition-all duration-300"
                      style={{ width: `${(stats.completed / stats.taskCount) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                <div className="flex items-center space-x-3">
                  {stats.overdue > 0 && (
                    <div className="flex items-center space-x-1 text-xs text-red-700 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{stats.overdue} overdue</span>
                    </div>
                  )}
                  {stats.pending > 0 && (
                    <div className="flex items-center space-x-1 text-xs text-amber-700 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{stats.pending} pending</span>
                    </div>
                  )}
                  {stats.overdue === 0 && stats.pending === 0 && (
                    <span className="font-mono text-xs text-stone-400">{stats.taskCount} tasks</span>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-orange-800 transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-8 h-8 text-stone-300" />
          </div>
          <h3 className="font-serif text-lg text-stone-900">
            {projects.length === 0 ? 'No projects yet' : 'No projects found'}
          </h3>
          <p className="text-sm text-stone-500 mt-1">
            {projects.length === 0 ? 'Create your first project to get started.' : 'Try adjusting your search or filter.'}
          </p>
          {projects.length === 0 && (
            <button onClick={() => setShowForm(true)} className="mt-4 inline-flex items-center space-x-2 bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">
              <Plus className="w-4 h-4" /><span>New Project</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
