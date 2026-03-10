import { FileText, CheckSquare, Users, MessageSquare } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Activity = Database['public']['Tables']['activities']['Row'];

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'task_created':
      case 'task_updated':
        return <CheckSquare className="w-5 h-5 text-blue-600" />;
      case 'approval_requested':
      case 'approval_completed':
        return <FileText className="w-5 h-5 text-green-600" />;
      case 'comment_added':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      default:
        return <Users className="w-5 h-5 text-gray-600" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Activity Feed</h3>
      <div className="space-y-3">
        {activities.map(activity => (
          <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
            {getActivityIcon(activity.activity_type)}
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                <span className="font-semibold">{activity.user_name}</span> {activity.description}
              </p>
              <p className="text-xs text-gray-500 mt-1">{formatTime(activity.created_at)}</p>
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <p className="text-center text-gray-500 py-8">No activity yet</p>
        )}
      </div>
    </div>
  );
}
