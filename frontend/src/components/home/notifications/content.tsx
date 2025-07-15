import { Bell } from "lucide-react";
import { NotificationObject } from "@/types/entities/notification.entity";
import NotificationItem from "./item";
import { useMemo } from "react";

interface NotificationContentProps {
  notifications: NotificationObject[];
  isLoading: boolean;
  error: string | null;
  loadingStates: {
    deleting: Set<number>;
    markingAsSeen: Set<number>;
  };
  onMarkAsSeen: (notification: NotificationObject) => void;
  onDeleteNotification: (notification: NotificationObject) => void;
  onClose: () => void;
  onRefresh: () => void;
}

interface StackedNotification {
  id: string;
  type: string;
  notifications: NotificationObject[];
  latestNotification: NotificationObject;
  count: number;
  allSeen: boolean;
}

const NotificationContent = ({
  notifications,
  isLoading,
  error,
  loadingStates,
  onMarkAsSeen,
  onDeleteNotification,
  onClose,
  onRefresh,
}: NotificationContentProps) => {
  const stackedNotifications = useMemo(() => {
    const grouped = new Map<string, NotificationObject[]>();

    notifications.forEach((notification) => {
      let groupKey = notification.type;

      if (
        notification.post_id &&
        ["LIKE", "COMMENT", "REACTION"].includes(notification.type)
      ) {
        groupKey = `${notification.type}_${notification.post_id}`;
      }

      if (
        notification.group_id &&
        ["GROUP_JOIN_REQUEST", "GROUP_JOIN_INVITE"].includes(notification.type)
      ) {
        groupKey = `${notification.type}_${notification.group_id}`;
      }

      if (!grouped.has(groupKey)) {
        grouped.set(groupKey, []);
      }
      grouped.get(groupKey)!.push(notification);
    });

    const stacked: StackedNotification[] = [];

    grouped.forEach((notificationGroup, groupKey) => {
      const sortedGroup = notificationGroup.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      const latestNotification = sortedGroup[0];
      const allSeen = sortedGroup.every((n) => n.seen);

      stacked.push({
        id: groupKey,
        type: latestNotification.type,
        notifications: sortedGroup,
        latestNotification,
        count: sortedGroup.length,
        allSeen,
      });
    });

    return stacked.sort(
      (a, b) =>
        new Date(b.latestNotification.created_at).getTime() -
        new Date(a.latestNotification.created_at).getTime()
    );
  }, [notifications]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin w-6 h-6 border-2 border-neonBlue border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-red-400">
        <p className="text-sm mb-2">{error}</p>
        <button
          onClick={onRefresh}
          className="text-xs text-neonBlue hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-gray-400">
        <Bell size={32} className="mb-2 opacity-50" />
        <p>No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-2">
        {stackedNotifications.map((stackedNotification) => (
          <div key={stackedNotification.id} className="relative">
            <NotificationItem
              notification={stackedNotification.latestNotification}
              loadingStates={loadingStates}
              onMarkAsSeen={onMarkAsSeen}
              onDeleteNotification={onDeleteNotification}
              onClose={onClose}
            />
            {stackedNotification.count > 1 && (
              <div className="absolute -top-2 -right-2 bg-neonBlue text-white text-xs font-semibold px-2 py-1 rounded-full min-w-[20px] text-center">
                {stackedNotification.count}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationContent;
