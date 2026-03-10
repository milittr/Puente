import { useEffect, useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { TaskList } from './TaskList';
import { ApprovalList } from './ApprovalList';
import { ActivityFeed } from './ActivityFeed';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];
type Activity = Database['public']['Tables']['activities']['Row'];

interface ProjectDetailProps {
  projectId: string;
  onBack: () => void;
}

export function ProjectDetail({ projectId, onBack }: ProjectDetailProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'approvals'>('tasks');

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const loadProjectData = async () => {
    const [projectData, tasksData, approvalsData, activitiesData] = await Promise.all([
      supabase.from('projects').select('*').eq('id', projectId).maybeSingle(),
      supabase.from('tasks').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
      supabase.from('approvals').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
      supabase.from('activities').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
    ]);

    if (projectData.data) setProject(projectData.data);
    if (tasksData.data) setTasks(tasksData.data);
    if (approvalsData.data) setApprovals(approvalsData.data);
    if (activitiesData.data) setActivities(activitiesData.data);
  };

  const handleTaskUpdate = async (taskId: string, status: string) => {
    await supabase.from('tasks').update({ status, updated_at: new Date().toISOString() }).eq('id', taskId);

    await supabase.from('activities').insert({
      project_id: projectId,
      activity_type: 'task_updated',
      description: `updated a task status to ${status}`,
      user_name: 'Current User',
    });

    loadProjectData();
  };

  const handleApprovalUpdate = async (approvalId: string, status: string) => {
    await supabase.from('approvals').update({
      status,
      approved_at: new Date().toISOString()
    }).eq('id', approvalId);

    await supabase.from('activities').insert({
      project_id: projectId,
      activity_type: 'approval_completed',
      description: `${status.toLowerCase()} an approval`,
      user_name: 'Current User',
    });

    loadProjectData();
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading project...</div>
      </div>
    );
  }

  const tasksByStatus = {
    'To Do': tasks.filter(t => t.status === 'To Do').length,
    'In Progress': tasks.filter(t => t.status === 'In Progress').length,
    'Waiting for Approval': tasks.filter(t => t.status === 'Waiting for Approval').length,
    'Blocked': tasks.filter(t => t.status === 'Blocked').length,
    'Complete': tasks.filter(t => t.status === 'Complete').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Back to Dashboard</span>
      </button>

      <div className="bg-gradient-to-r from-[#8B3A3A] to-[#9B4545] rounded-2xl p-8 text-white mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
            <p className="text-white/90 text-lg">{project.client_name}</p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="px-4 py-2 bg-white/20 rounded-full font-semibold">
              {project.phase}
            </span>
            <span className="px-4 py-2 bg-white/20 rounded-full font-semibold">
              {project.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4 mt-8">
          {Object.entries(tasksByStatus).map(([status, count]) => (
            <div key={status} className="bg-white/10 rounded-xl p-4">
              <p className="text-2xl font-bold">{count}</p>
              <p className="text-sm text-white/80 mt-1">{status}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex space-x-4">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    activeTab === 'tasks'
                      ? 'bg-[#FF6B58] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Tasks ({tasks.length})
                </button>
                <button
                  onClick={() => setActiveTab('approvals')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    activeTab === 'approvals'
                      ? 'bg-[#FF6B58] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Approvals ({approvals.length})
                </button>
              </div>
              <button className="flex items-center space-x-2 bg-[#FF6B58] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#FF7B68] transition-colors">
                <Plus className="w-5 h-5" />
                <span>Add {activeTab === 'tasks' ? 'Task' : 'Approval'}</span>
              </button>
            </div>

            {activeTab === 'tasks' ? (
              <TaskList
                tasks={tasks}
                onTaskUpdate={handleTaskUpdate}
                onTaskCreate={async (task) => {
                  await supabase.from('tasks').insert(task);
                  await supabase.from('activities').insert({
                    project_id: projectId,
                    activity_type: 'task_created',
                    description: `created a new task "${task.title}"`,
                    user_name: 'Current User',
                  });
                  loadProjectData();
                }}
                projectId={projectId}
              />
            ) : (
              <ApprovalList approvals={approvals} onApprovalUpdate={handleApprovalUpdate} />
            )}
          </div>
        </div>

        <div className="col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <ActivityFeed activities={activities} />
          </div>
        </div>
      </div>
    </div>
  );
}
