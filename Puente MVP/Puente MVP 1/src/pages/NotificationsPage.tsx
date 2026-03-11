import { Bell, CheckSquare, FileText, ClipboardCheck, AlertTriangle, MessageSquare } from 'lucide-react';

const notifications = [
  { id: 1, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', title: 'New task assigned to you', message: '"Select lighting fixtures" on Downtown Office Renovation', time: '15 min ago', unread: true },
  { id: 2, type: 'approval', icon: ClipboardCheck, iconColor: 'text-amber-500', title: 'Approval needs your action', message: '"CD package review" requires your sign-off', time: '1h ago', unread: true },
  { id: 3, type: 'overdue', icon: AlertTriangle, iconColor: 'text-red-500', title: 'Task overdue', message: '"MEP coordination" on Boutique Hotel is past due', time: '3h ago', unread: true },
  { id: 4, type: 'comment', icon: MessageSquare, iconColor: 'text-purple-500', title: 'Comment on your task', message: 'Sarah Chen commented on "Floor plan layouts"', time: '5h ago', unread: false },
  { id: 5, type: 'approval', icon: FileText, iconColor: 'text-green-500', title: 'Approval completed', message: '"Material selections" was approved by John Smith', time: 'Yesterday', unread: false },
  { id: 6, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', title: 'Task status updated', message: '"Lobby furniture spec" marked as Complete', time: 'Yesterday', unread: false },
  { id: 7, type: 'task', icon: CheckSquare, iconColor: 'text-blue-500', title: 'Task created', message: 'Michael Torres created "Space planning concept"', time: '2 days ago', unread: false },
];

export function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{notifications.filter(n => n.unread).length} unread</p>
        </div>
        <button className="text-sm text-coral-500 hover:text-coral-600 font-medium">Mark all as read</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        {notifications.map((n) => (
          <div key={n.id} className={`flex items-start space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${n.unread ? 'bg-coral-50/40 dark:bg-coral-900/10' : ''}`}>
            <div className={`mt-0.5 flex-shrink-0 ${n.iconColor}`}>
              <n.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <p className={`text-sm ${n.unread ? 'font-semibold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>{n.title}</p>
                {n.unread && <div className="w-2 h-2 rounded-full bg-coral-500 flex-shrink-0 mt-1.5" />}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">{n.time}</p>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">All caught up!</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">No new notifications.</p>
        </div>
      )}
    </div>
  );
}
