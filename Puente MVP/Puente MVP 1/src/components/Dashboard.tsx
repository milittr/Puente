import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ProjectCard } from './ProjectCard';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];

interface DashboardProps {
  onProjectSelect: (projectId: string) => void;
}

export function Dashboard({ onProjectSelect }: DashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    client_name: '',
    phase: 'SD',
    budget: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [projectsData, tasksData, approvalsData] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('tasks').select('*'),
      supabase.from('approvals').select('*'),
    ]);

    if (projectsData.data) setProjects(projectsData.data);
    if (tasksData.data) setTasks(tasksData.data);
    if (approvalsData.data) setApprovals(approvalsData.data);
    setLoading(false);
  };

  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter(t => t.project_id === projectId);
    const overdueCount = projectTasks.filter(t => {
      if (!t.due_date) return false;
      return new Date(t.due_date) < new Date() && t.status !== 'Complete';
    }).length;

    const pendingApprovals = approvals.filter(
      a => a.project_id === projectId && a.status === 'Pending'
    ).length;

    return { overdueCount, pendingApprovals };
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.client_name) {
      await supabase.from('projects').insert({
        name: formData.name,
        client_name: formData.client_name,
        phase: formData.phase,
        status: 'Active',
        budget: formData.budget ? parseFloat(formData.budget) : null,
      });
      setFormData({ name: '', client_name: '', phase: 'SD', budget: '' });
      setShowForm(false);
      loadData();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading projects...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Active Projects</h2>
          <p className="text-gray-600 mt-1">Monitor project health and alignment</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#FF6B58] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#FF7B68] transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New Project</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreateProject} className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Project name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
              required
            />
            <input
              type="text"
              placeholder="Client name"
              value={formData.client_name}
              onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
              required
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
            <input
              type="number"
              placeholder="Budget (optional)"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6B58]"
            />
          </div>
          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-[#FF6B58] text-white px-4 py-3 rounded-lg font-semibold hover:bg-[#FF7B68] transition-colors"
            >
              Create Project
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No projects yet. Create your first project to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => {
            const stats = getProjectStats(project.id);
            return (
              <ProjectCard
                key={project.id}
                project={project}
                overdueCount={stats.overdueCount}
                pendingApprovals={stats.pendingApprovals}
                onClick={() => onProjectSelect(project.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
