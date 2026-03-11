import { useState } from 'react';
import { Bell, CheckSquare, FileText, ClipboardCheck, AlertTriangle, MessageSquare } from 'lucide-react';

const initialNotifications = [
  // Today
  { id: 1, type: 'task', icon: CheckSquare, iconColor: 'text-orange-800', iconBg: 'bg-orange-50', title: 'New task assigned to you', message: '"Select lighting fixtures" on Downtown Office Renovation', time: '15 min ago', group: 'Today', unread: true },
  { id: 2, type: 'approval', icon: ClipboardCheck, iconColor: 'text-amber-700', iconBg: 'bg-amber-50', title: 'Approval needs your action', message: '"CD package review" requires your sign-off', time: '1h ago', group: 'Today', unread: true },
  { id: 3, type: 'overdue', icon: AlertTriangle, iconColor: 'text-red-700', iconBg: 'bg-red-50', title: 'Task overdue', message: '"MEP coordination" on Boutique Hotel is past due', time: '3h ago', group: 'Today', unread: true },
  { id: 4, type: 'comment', icon: MessageSquare, iconColor: 'text-stone-600', iconBg: 'bg-stone-100', title: 'Comment on your task', message: 'Sarah Chen commented on "Floor plan layouts"', time: '5h ago', group: 'Today', unread: false },
  // Yesterday
  { id: 5, type: 'approval', icon: FileText, iconColor: 'text-green-700', iconBg: 'bg-green-50', title: 'Approval completed', message: '"Material selections" was approved by John Smith', time: 'Yesterday at 4:30 PM', group: 'Yesterday', unread: false },
  { id: 6, type: 'task', icon: CheckSquare, iconColor: 'text-orange-800', iconBg: 'bg-orange-50', title: 'Task status updated', message: '"Lobby furniture spec" marked as Complete', time: 'Yesterday at 2:15 PM', group: 'Yesterday', unread: false },
  { id: 7, type: 'approval', icon: ClipboardCheck, iconColor: 'text-amber-700', iconBg: 'bg-amber-50', title: 'New approval request', message: 'Michael Torres requested approval for "Flooring samples"', time: 'Yesterday at 11:00 AM', group: 'Yesterday', unread: false },
  // Earlier
  { id: 8, type: 'task', icon: CheckSquare, iconColor: 'text-orange-800', iconBg: 'bg-orange-50', title: 'Task created', message: 'Michael Torres created "Space planning concept"', time: '2 days ago', group: 'Earlier', unread: false },
  { id: 9, type: 'comment', icon: MessageSquare, iconColor: 'text-stone-600', iconBg: 'bg-stone-100', title: 'New comment', message: 'Emily Park replied to "Elevator lobby finishes"', time: '3 days ago', group: 'Earlier', unread: false },
  { id: 10, type: 'overdue', icon: AlertTriangle, iconColor: 'text-red-700', iconBg: 'bg-red-50', title: 'Due date reminder', message: '"Plumbing fixture selections" is due tomorrow', time: '4 days ago', group: 'Earlier', unread: false },
  { id: 11, type: 'task', icon: CheckSquare, iconColor: 'text-orange-800', iconBg: 'bg-orange-50', title: 'Task reassigned', message: '"Window treatment specs" reassigned to you by James Liu', time: '5 days ago', group: 'Earlier', unread: false },
];

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const toggleRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  const displayed = filter === 'unread' ? notifications.filter(n => n.unread) : notifications;
  const groups = ['Today', 'Yesterday', 'Earlier'] as const;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Notifications</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm text-orange-800 hover:text-orange-900 font-medium transition-colors">
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center space-x-1 border-b border-stone-200">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            filter === 'all' ? 'border-orange-800 text-orange-800' : 'border-transparent text-stone-500 hover:text-stone-700'
          }`}
        >
          All
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filter === 'all' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>{notifications.length}</span>
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            filter === 'unread' ? 'border-orange-800 text-orange-800' : 'border-transparent text-stone-500 hover:text-stone-700'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filter === 'unread' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>{unreadCount}</span>
          )}
        </button>
      </div>

      {/* Grouped notifications */}
      <div className="space-y-5">
        {groups.map((group) => {
          const items = displayed.filter(n => n.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group}>
              <h3 className="font-mono text-xs text-stone-400 uppercase tracking-wide mb-2 px-1">{group}</h3>
              <div className="bg-white rounded-lg border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                {items.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => toggleRead(n.id)}
                    className={`flex items-start space-x-3 px-4 py-3 hover:bg-stone-50 transition-colors cursor-pointer ${n.unread ? 'bg-orange-50/30' : ''}`}
                  >
                    <div className={`w-9 h-9 rounded-lg ${n.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <n.icon className={`w-4 h-4 ${n.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm ${n.unread ? 'font-medium text-stone-900' : 'text-stone-700'}`}>{n.title}</p>
                        {n.unread && <div className="w-2 h-2 rounded-full bg-orange-800 flex-shrink-0 mt-1.5" />}
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">{n.message}</p>
                      <p className="font-mono text-xs text-stone-400 mt-1">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
            <Bell className="w-7 h-7 text-stone-300" />
          </div>
          <h3 className="font-serif text-lg text-stone-900">
            {filter === 'unread' ? 'No unread notifications' : 'All caught up!'}
          </h3>
          <p className="text-sm text-stone-500 mt-1">
            {filter === 'unread' ? 'Switch to "All" to see past notifications.' : 'No new notifications.'}
          </p>
        </div>
      )}
    </div>
  );
}
