import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Approval = Database['public']['Tables']['approvals']['Row'];
type Activity = Database['public']['Tables']['activities']['Row'];

export function DashboardPage() {
  const { user } = useAuth();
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
      // Supabase not available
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

  const pendingApprovalsList = approvals.filter((a) => a.status === 'Pending').slice(0, 5);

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
        return <CheckSquare className="w-4 h-4 text-blue-500" />;
      case 'approval_requested':
      case 'approval_completed':
        return <FileText className="w-4 h-4 text-green-500" />;
      case 'comment_added':
        return <MessageSquare className="w-4 h-4 text-purple-500" />;
      default:
        return <Users className="w-4 h-4 text-gray-500" />;
    }
  };

  const stats = [
    { label: 'Active Projects', value: activeProjects, icon: FolderKanban, iconColor: 'text-blue-500', bg: 'bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/30 dark:to-blue-800/20', border: 'border-blue-100 dark:border-blue-800/40' },
    { label: 'Overdue Tasks', value: overdueTasks, icon: AlertTriangle, iconColor: 'text-red-500', bg: 'bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-900/30 dark:to-red-800/20', border: 'border-red-100 dark:border-red-800/40' },
    { label: 'Pending Approvals', value: pendingApprovals, icon: Clock, iconColor: 'text-amber-500', bg: 'bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/30 dark:to-amber-800/20', border: 'border-amber-100 dark:border-amber-800/40' },
    { label: 'Due This Week', value: dueThisWeek, icon: CalendarDays, iconColor: 'text-green-500', bg: 'bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/30 dark:to-green-800/20', border: 'border-green-100 dark:border-green-800/40' },
  ];

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <div className="skeleton h-8 w-64 mb-2 rounded-lg" />
          <div className="skeleton h-4 w-80 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{greeting}, {firstName}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Here's what needs your attention today.</p>
        </div>
        <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/40">
          <TrendingUp className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
          <span className="text-xs font-medium text-green-700 dark:text-green-400">{completionRate}% tasks complete</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-children">
        {stats.map((stat) => (
          <div key={stat.label} className={`${stat.bg} rounded-2xl border ${stat.border} p-5 card-hover`}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-white/70 dark:bg-gray-800/50 flex items-center justify-center shadow-sm">
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Three-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks Due Soon */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Tasks Due Soon</h2>
            </div>
            <Link to="/tasks" className="text-xs text-coral-500 hover:text-coral-600 font-medium flex items-center group">
              View all <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {upcomingTasks.map((task) => {
              const isOverdue = task.due_date && new Date(task.due_date) < new Date();
              return (
                <div key={task.id} className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    isOverdue ? 'bg-red-500 animate-pulse' : task.status === 'In Progress' ? 'bg-blue-500' : task.status === 'Blocked' ? 'bg-red-400' : 'bg-gray-300 dark:bg-gray-600'
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{getProjectName(task.project_id)}</p>
                    <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                      {task.due_date && (
                        <span className={`text-xs font-medium ${isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
                          {isOverdue ? 'Overdue · ' : ''}{format(new Date(task.due_date), 'MMM d')}
                        </span>
                      )}
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                        task.status === 'In Progress' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                        task.status === 'Blocked' ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                        task.status === 'Waiting for Approval' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                        'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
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
                <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-3">
                  <CheckSquare className="w-6 h-6 text-green-400 dark:text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No pending tasks</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">You're all caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Pending Approvals</h2>
            </div>
            <Link to="/approvals" className="text-xs text-coral-500 hover:text-coral-600 font-medium flex items-center group">
              View all <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {pendingApprovalsList.map((approval) => (
              <div key={approval.id} className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{approval.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{getProjectName(approval.project_id)}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Approver: {approval.approver}</p>
                </div>
              </div>
            ))}
            {pendingApprovalsList.length === 0 && (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-green-400 dark:text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No pending approvals</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">All clear!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5 text-purple-500" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            </div>
          </div>
          <div className="space-y-0.5">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                  {getActivityIcon(activity.activity_type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium text-gray-900 dark:text-white">{activity.user_name}</span>{' '}
                    {activity.description}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatRelativeTime(activity.created_at)}</p>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="w-6 h-6 text-gray-300 dark:text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
