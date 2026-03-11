import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from './supabase';

export interface Notification {
  id: string;
  type: 'task' | 'approval' | 'overdue' | 'comment';
  title: string;
  message: string;
  time: string;
  group: 'Today' | 'Yesterday' | 'Earlier';
  unread: boolean;
  // Navigation data
  linkTo?: string;
  projectId?: string;
}

interface NotificationsContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  refresh: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType | null>(null);

const STORAGE_KEY = 'puente_read_notifications';

function getReadIds(): Set<string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

function getGroup(date: Date): 'Today' | 'Yesterday' | 'Earlier' {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (itemDate.getTime() === today.getTime()) return 'Today';
  if (itemDate.getTime() === yesterday.getTime()) return 'Yesterday';
  return 'Earlier';
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(() => getReadIds());

  const buildNotifications = useCallback(async () => {
    try {
      const [tasksRes, approvalsRes, projectsRes] = await Promise.all([
        supabase.from('tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('approvals').select('*').order('created_at', { ascending: false }),
        supabase.from('projects').select('id, name'),
      ]);

      const tasks = tasksRes.data || [];
      const approvals = approvalsRes.data || [];
      const projects = projectsRes.data || [];

      const projectMap = new Map(projects.map(p => [p.id, p.name]));
      const now = new Date();
      const notifs: Notification[] = [];

      // Generate notifications from pending approvals (these are actionable)
      approvals
        .filter(a => a.status === 'Pending')
        .forEach(a => {
          const createdAt = new Date(a.created_at);
          notifs.push({
            id: `approval-${a.id}`,
            type: 'approval',
            title: 'Approval needs your action',
            message: `"${a.title}" requires your sign-off`,
            time: getTimeAgo(createdAt),
            group: getGroup(createdAt),
            unread: !readIds.has(`approval-${a.id}`),
            linkTo: '/approvals',
            projectId: a.project_id,
          });
        });

      // Generate notifications from overdue tasks
      tasks
        .filter(t => t.due_date && new Date(t.due_date) < now && t.status !== 'Complete')
        .forEach(t => {
          const dueDate = new Date(t.due_date);
          notifs.push({
            id: `overdue-${t.id}`,
            type: 'overdue',
            title: 'Task overdue',
            message: `"${t.title}" on ${projectMap.get(t.project_id) || 'Unknown Project'} is past due`,
            time: getTimeAgo(dueDate),
            group: getGroup(dueDate),
            unread: !readIds.has(`overdue-${t.id}`),
            linkTo: `/projects/${t.project_id}`,
            projectId: t.project_id,
          });
        });

      // Generate notifications from recently assigned tasks (last 7 days)
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      tasks
        .filter(t => new Date(t.created_at) > sevenDaysAgo)
        .slice(0, 5) // Limit recent task notifications
        .forEach(t => {
          const createdAt = new Date(t.created_at);
          notifs.push({
            id: `task-${t.id}`,
            type: 'task',
            title: 'Task assigned',
            message: `"${t.title}" on ${projectMap.get(t.project_id) || 'Unknown Project'}`,
            time: getTimeAgo(createdAt),
            group: getGroup(createdAt),
            unread: !readIds.has(`task-${t.id}`),
            linkTo: `/projects/${t.project_id}`,
            projectId: t.project_id,
          });
        });

      // Generate notifications from completed approvals (last 7 days)
      approvals
        .filter(a => a.status === 'Approved' && a.approved_at && new Date(a.approved_at) > sevenDaysAgo)
        .forEach(a => {
          const approvedAt = new Date(a.approved_at);
          notifs.push({
            id: `approved-${a.id}`,
            type: 'approval',
            title: 'Approval completed',
            message: `"${a.title}" was approved by ${a.approver}`,
            time: getTimeAgo(approvedAt),
            group: getGroup(approvedAt),
            unread: !readIds.has(`approved-${a.id}`),
            linkTo: '/approvals',
            projectId: a.project_id,
          });
        });

      // Sort by time (newest first) - use the original date for sorting
      notifs.sort((a, b) => {
        const groupOrder = { Today: 0, Yesterday: 1, Earlier: 2 };
        if (groupOrder[a.group] !== groupOrder[b.group]) {
          return groupOrder[a.group] - groupOrder[b.group];
        }
        return 0; // Keep order within groups
      });

      setNotifications(notifs);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  }, [readIds]);

  useEffect(() => {
    buildNotifications();
    const interval = setInterval(buildNotifications, 30000);
    return () => clearInterval(interval);
  }, [buildNotifications]);

  const markAsRead = useCallback((id: string) => {
    setReadIds(prev => {
      const next = new Set(prev);
      next.add(id);
      saveReadIds(next);
      return next;
    });
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    const allIds = new Set(notifications.map(n => n.id));
    setReadIds(prev => {
      const next = new Set([...prev, ...allIds]);
      saveReadIds(next);
      return next;
    });
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  }, [notifications]);

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <NotificationsContext.Provider
      value={{ notifications, unreadCount, markAsRead, markAllAsRead, refresh: buildNotifications }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationsProvider');
  }
  return ctx;
}
