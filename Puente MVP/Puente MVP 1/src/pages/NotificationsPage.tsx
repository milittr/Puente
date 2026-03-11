import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckSquare, ClipboardCheck, AlertTriangle, ExternalLink } from 'lucide-react';
import { useNotifications, Notification } from '../lib/NotificationsContext';

function getIcon(type: Notification['type']) {
  switch (type) {
    case 'task':
      return { icon: CheckSquare, color: 'text-orange-800', bg: 'bg-orange-50' };
    case 'approval':
      return { icon: ClipboardCheck, color: 'text-amber-700', bg: 'bg-amber-50' };
    case 'overdue':
      return { icon: AlertTriangle, color: 'text-red-700', bg: 'bg-red-50' };
    default:
      return { icon: Bell, color: 'text-stone-600', bg: 'bg-stone-100' };
  }
}

export function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const displayed = filter === 'unread' ? notifications.filter(n => n.unread) : notifications;
  const groups = ['Today', 'Yesterday', 'Earlier'] as const;

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read first
    if (notification.unread) {
      markAsRead(notification.id);
    }
    // Navigate to the relevant page
    if (notification.linkTo) {
      navigate(notification.linkTo);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Notifications</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead} 
            className="text-sm text-orange-800 hover:text-orange-900 font-medium transition-colors"
          >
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
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filter === 'all' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>
            {notifications.length}
          </span>
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            filter === 'unread' ? 'border-orange-800 text-orange-800' : 'border-transparent text-stone-500 hover:text-stone-700'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filter === 'unread' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>
              {unreadCount}
            </span>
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
                {items.map((n) => {
                  const { icon: Icon, color, bg } = getIcon(n.type);
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left flex items-start space-x-3 px-4 py-3 hover:bg-stone-50 transition-colors group ${n.unread ? 'bg-orange-50/40' : ''}`}
                    >
                      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Icon className={`w-4 h-4 ${color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm ${n.unread ? 'font-medium text-stone-900' : 'text-stone-700'}`}>
                            {n.title}
                          </p>
                          <div className="flex items-center space-x-2 flex-shrink-0">
                            {n.linkTo && (
                              <ExternalLink className="w-3.5 h-3.5 text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                            {n.unread && <div className="w-2 h-2 rounded-full bg-orange-800" />}
                          </div>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="font-mono text-xs text-stone-400 mt-1">{n.time}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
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
