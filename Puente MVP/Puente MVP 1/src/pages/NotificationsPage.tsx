import { useState } from 'react';
import { Bell, CheckSquare, FileText, ClipboardCheck, AlertTriangle, MessageSquare } from 'lucide-react';

const initialNotifications = [
  { id: 1, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', iconBg: 'bg-blue-50 dark:bg-blue-900/20', title: 'New task assigned to you', message: '"Select lighting fixtures" on Downtown Office Renovation', time: '15 min ago', unread: true },
  { id: 2, type: 'approval', icon: ClipboardCheck, iconColor: 'text-amber-500', iconBg: 'bg-amber-50 dark:bg-amber-900/20', title: 'Approval needs your action', message: '"CD package review" requires your sign-off', time: '1h ago', unread: true },
  { id: 3, type: 'overdue', icon: AlertTriangle, iconColor: 'text-red-500', iconBg: 'bg-red-50 dark:bg-red-900/20', title: 'Task overdue', message: '"MEP coordination" on Boutique Hotel is past due', time: '3h ago', unread: true },
  { id: 4, type: 'comment', icon: MessageSquare, iconColor: 'text-purple-500', iconBg: 'bg-purple-50 dark:bg-purple-900/20', title: 'Comment on your task', message: 'Sarah Chen commented on "Floor plan layouts"', time: '5h ago', unread: false },
  { id: 5, type: 'approval', icon: FileText, iconColor: 'text-green-500', iconBg: 'bg-green-50 dark:bg-green-900/20', title: 'Approval completed', message: '"Material selections" was approved by John Smith', time: 'Yesterday', unread: false },
  { id: 6, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', iconBg: 'bg-blue-50 dark:bg-blue-900/20', title: 'Task status updated', message: '"Lobby furniture spec" marked as Complete', time: 'Yesterday', unread: false },
  { id: 7, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', iconBg: 'bg-blue-50 dark:bg-blue-900/20', title: 'Task created', message: 'Michael Torres created "Space planning concept"', time: '2 days ago', unread: false },
];

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const toggleRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm text-coral-500 hover:text-coral-600 font-medium transition-colors">
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 shadow-sm overflow-hidden">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => toggleRead(n.id)}
            className={`flex items-start space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${n.unread ? 'bg-coral-50/30 dark:bg-coral-900/10' : ''}`}
          >
            <div className={`w-9 h-9 rounded-xl ${n.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
              <n.icon className={`w-4 h-4 ${n.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm ${n.unread ? 'font-semibold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>{n.title}</p>
                {n.unread && <div className="w-2 h-2 rounded-full bg-coral-500 flex-shrink-0 mt-1.5 animate-pulse" />}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{n.time}</p>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">All caught up!</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">No new notifications.</p>
        </div>
      )}
    </div>
  );
}
