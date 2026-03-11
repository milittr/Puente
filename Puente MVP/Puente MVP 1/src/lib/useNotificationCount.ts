import { useNotifications } from './NotificationsContext';

export function useNotificationCount() {
  const { unreadCount } = useNotifications();
  return unreadCount;
}
