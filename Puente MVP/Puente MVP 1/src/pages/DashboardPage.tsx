import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  FolderKanban,
  AlertTriangle,
  Clock,
  CalendarDays,
  ArrowRight,
  CheckSquare,
  FileText,
  Users,
  MessageSquare,
  TrendingUp,
  Plus,
  Zap,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';
import { PageSkeleton } from '../components/PageSkeleton';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];
type Activity = Database['public']['Tables']['activities']['Row'];

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pRes, tRes, aRes, actRes] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').order('due_date', { ascending: true }),
        supabase.from('approvals').select('*').order('created_at', { ascending: false }),
        supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(10),
      ]);
      if (pRes.data) setProjects(pRes.data);
      if (tRes.data) setTasks(tRes.data);
      if (aRes.data) setApprovals(aRes.data);
      if (actRes.data) setActivities(actRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const overdueTasks = tasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'Complete').length;
  const pendingApprovals = approvals.filter((a) => a.status === 'Pending').length;
  const dueThisWeek = tasks.filter((t) => {
    if (!t.due_date || t.status === 'Complete') return false;
    const due = new Date(t.due_date);
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 86400000);
    return due >= now && due <= weekFromNow;
  }).length;

  const completedTasks = tasks.filter((t) => t.status === 'Complete').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const upcomingTasks = tasks
    .filter((t) => t.status !== 'Complete')
    .sort((a, b) => {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    })
    .slice(0, 5);

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name ?? 'Unknown Project';

  const formatRelativeTime = (timestamp: string) => {
    const diffMs = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return format(new Date(timestamp), 'MMM d');
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'task_created':
      case 'task_updated':
        return <CheckSquare className="w-4 h-4 text-stone-500" />;
      case 'approval_requested':
      case 'approval_completed':
        return <FileText className="w-4 h-4 text-stone-500" />;
      case 'comment_added':
        return <MessageSquare className="w-4 h-4 text-stone-500" />;
      default:
        return <Users className="w-4 h-4 text-stone-400" />;
    }
  };

  const stats = [
    { label: 'Active Projects', value: activeProjects, icon: FolderKanban, link: '/projects' },
    { label: 'Overdue Tasks', value: overdueTasks, icon: AlertTriangle, link: '/tasks', alert: overdueTasks > 0 },
    { label: 'Pending Approvals', value: pendingApprovals, icon: Clock, link: '/approvals' },
    { label: 'Due This Week', value: dueThisWeek, icon: CalendarDays, link: '/tasks' },
  ];

  const needsAttention = overdueTasks > 0 || pendingApprovals > 0;
  const subtitle = needsAttention
    ? `${overdueTasks > 0 ? `${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''}` : ''}${overdueTasks > 0 && pendingApprovals > 0 ? ' and ' : ''}${pendingApprovals > 0 ? `${pendingApprovals} pending approval${pendingApprovals > 1 ? 's' : ''}` : ''} need${overdueTasks + pendingApprovals === 1 ? 's' : ''} your attention.`
    : 'Everything is on track. Nice work!';

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">{greeting}, {firstName}</h1>
          <p className="text-sm text-stone-500 mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 w-fit">
          <TrendingUp className="w-3.5 h-3.5 text-stone-600" />
          <span className="text-xs font-medium text-stone-700 font-mono tabular-nums">{completionRate}% complete</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-3">
        <div className="flex items-center space-x-1.5 text-xs text-stone-400">
          <Zap className="w-3.5 h-3.5" />
          <span className="font-medium uppercase tracking-wider">Quick Actions</span>
        </div>
        <button onClick={() => navigate('/projects')} className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors">
          <Plus className="w-3 h-3" /><span>New Project</span>
        </button>
        <button onClick={() => navigate('/tasks')} className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors">
          <CheckSquare className="w-3 h-3" /><span>View Tasks</span>
        </button>
        <button onClick={() => navigate('/approvals')} className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors">
          <FileText className="w-3 h-3" /><span>Approvals</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 stagger-children">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.link)}
            className="bg-white rounded-lg border border-stone-200 px-4 py-3 card-hover text-left cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-4 h-4 ${stat.alert ? 'text-red-600' : 'text-stone-400'}`} />
            </div>
            <p className={`font-mono text-2xl tabular-nums ${stat.alert ? 'text-red-600' : 'text-stone-900'}`}>{stat.value}</p>
            <p className="text-xs text-stone-500 mt-0.5">{stat.label}</p>
          </button>
        ))}
      </div>

      {/* Two-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tasks Due Soon */}
        <div className="bg-white rounded-lg border border-stone-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-stone-400" />
              <h2 className="text-sm font-medium text-stone-900">Tasks Due Soon</h2>
            </div>
            <Link to="/tasks" className="text-xs text-orange-800 hover:text-orange-900 font-medium flex items-center group">
              View all <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {upcomingTasks.map((task) => {
              const isOverdue = task.due_date && new Date(task.due_date) < new Date();
              return (
                <div key={task.id} className="flex items-start space-x-3 px-4 py-3 hover:bg-stone-50 transition-colors cursor-pointer" onClick={() => navigate(`/projects/${task.project_id}`)}>
                  <div className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${
                    isOverdue ? 'bg-red-500' : task.status === 'In Progress' ? 'bg-orange-800' : 'bg-stone-300'
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-stone-900 truncate">{task.title}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{getProjectName(task.project_id)}</p>
                    <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                      {task.due_date && (
                        <span className={`font-mono text-xs uppercase ${isOverdue ? 'text-red-600' : 'text-stone-400'}`}>
                          {isOverdue ? 'Overdue · ' : ''}{format(new Date(task.due_date), 'MMM d')}
                        </span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        task.status === 'In Progress' ? 'bg-orange-50 text-orange-800 border border-orange-200' :
                        task.status === 'Blocked' ? 'bg-red-50 text-red-700 border border-red-200' :
                        task.status === 'Waiting for Approval' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                        'bg-stone-100 text-stone-700 border border-stone-200'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            {upcomingTasks.length === 0 && (
              <div className="text-center py-10">
                <CheckSquare className="w-6 h-6 text-stone-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-stone-700">No pending tasks</p>
                <p className="text-xs text-stone-400 mt-1">You're all caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-stone-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-stone-400" />
              <h2 className="text-sm font-medium text-stone-900">Recent Activity</h2>
            </div>
            <Link to="/notifications" className="text-xs text-orange-800 hover:text-orange-900 font-medium flex items-center group">
              View all <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 px-4 py-3 hover:bg-stone-50 transition-colors">
                <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
                  {getActivityIcon(activity.activity_type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-stone-600">
                    <span className="font-medium text-stone-900">{activity.user_name}</span>{' '}
                    {activity.description}
                  </p>
                  <p className="font-mono text-xs text-stone-400 mt-0.5 uppercase">{formatRelativeTime(activity.created_at)}</p>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="text-center py-10">
                <MessageSquare className="w-6 h-6 text-stone-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-stone-700">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
