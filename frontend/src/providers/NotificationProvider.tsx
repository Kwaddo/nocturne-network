import { FC, ReactNode } from "react";
import { notificationsClient } from "@/lib/api/clients";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { NotificationObject } from "@/types/entities/notification.entity";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useMemo, useEffect, useState } from "react";
import {
  NotificationContext,
  NotificationContextType,
} from "@/contexts/NotificationContext";

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: FC<NotificationProviderProps> = ({
  children,
}) => {
  const {
    notifications: realtimeNotifications,
    clearNotifications,
    markNotificationAsSeen,
    markAllNotificationsAsSeen,
    removeNotification,
    unreadNotificationCount: realtimeUnreadCount,
  } = useWebSocket();

  const [hasInitialLoad, setHasInitialLoad] = useState(false);
  const [initialNotifications, setInitialNotifications] = useState<
    NotificationObject[]
  >([]);

  const {
    data: apiData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await notificationsClient.getNotifications.query({});

      if (response.status !== 200) {
        throw new Error(`Failed to fetch notifications: ${response.status}`);
      }

      return response.body;
    },
    staleTime: Infinity,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    enabled: !hasInitialLoad,
  });

  useEffect(() => {
    if (apiData && !hasInitialLoad) {
      setInitialNotifications(apiData.notifications || []);
      setHasInitialLoad(true);
    }
  }, [apiData, hasInitialLoad]);

  const deleteNotificationMutation =
    notificationsClient.deleteNotification.useMutation({
      onSuccess: () => {
        toast.success("Notification deleted successfully!");
      },
      onError: (error) => {
        console.error("Delete notification error:", error);
        toast.error("Failed to delete notification");
      },
    });

  const deleteAllNotificationsMutation =
    notificationsClient.deleteAllNotifications.useMutation({
      onError: (error) => {
        console.error("Delete all notifications error:", error);
        toast.error("Failed to clear all notifications");
      },
    });

  const markAsSeenMutation = notificationsClient.markAsSeen.useMutation({
    onError: (error) => {
      console.error("Mark as seen error:", error);
      toast.error("Failed to mark notification as seen");
    },
  });

  const markAllAsSeenMutation = notificationsClient.markAllAsSeen.useMutation({
    onError: (error) => {
      console.error("Mark all as seen error:", error);
      toast.error("Failed to mark all notifications as seen");
    },
  });

  const allNotifications = useMemo(() => {
    const currentInitialNotifications = hasInitialLoad
      ? initialNotifications
      : [];

    const formattedRealtimeNotifications: NotificationObject[] =
      realtimeNotifications.map((notif) => ({
        id: notif.id,
        user_id: notif.user_id,
        from_user_id: notif.from_user_id,
        from_username: notif.from_username,
        type: notif.type,
        post_id: notif.post_id,
        comment_id: notif.comment_id,
        message_id: notif.message_id,
        group_id: notif.group_id,
        seen: notif.seen,
        created_at: notif.created_at,
      }));

    const combined = [
      ...formattedRealtimeNotifications,
      ...currentInitialNotifications,
    ];

    return combined.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [initialNotifications, realtimeNotifications, hasInitialLoad]);

  const deleteNotification = async (notificationId: number): Promise<void> => {
    if (notificationId === 0) {
      toast.info("This notification will be removed when you refresh");
      return;
    }

    removeNotification(notificationId);
    setInitialNotifications((prev) =>
      prev.filter((notif) => notif.id !== notificationId)
    );

    await deleteNotificationMutation.mutateAsync({
      query: { notification_id: notificationId.toString() },
      body: undefined,
    });
  };

  const markAsSeen = async (notificationId: number): Promise<void> => {
    setInitialNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, seen: true } : notif
      )
    );

    markNotificationAsSeen(notificationId);

    try {
      await markAsSeenMutation.mutateAsync({
        query: { notification_id: notificationId.toString() },
        body: undefined,
      });
    } catch (error) {
      setInitialNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, seen: false } : notif
        )
      );
      throw error;
    }
  };

  const markAllAsSeen = async (): Promise<void> => {
    setInitialNotifications((prev) =>
      prev.map((notif) => ({ ...notif, seen: true }))
    );

    markAllNotificationsAsSeen();

    try {
      await markAllAsSeenMutation.mutateAsync({
        body: undefined,
      });
      toast.success("All notifications marked as seen!");
    } catch (error) {
      console.error("Failed to mark all notifications as seen:", error);
      setInitialNotifications((prev) =>
        prev.map((notif) => ({
          ...notif,
          seen:
            apiData?.notifications.find((n) => n.id === notif.id)?.seen ||
            false,
        }))
      );
      throw error;
    }
  };

  const unreadCount = useMemo(() => {
    const unreadInitialCount = initialNotifications.filter(
      (notif) => !notif.seen
    ).length;

    return unreadInitialCount + realtimeUnreadCount;
  }, [initialNotifications, realtimeUnreadCount]);

  const clearAllNotifications = async () => {
    clearNotifications();
    setInitialNotifications([]);

    await deleteAllNotificationsMutation.mutateAsync({
      body: undefined,
    });

    toast.success("All notifications cleared!");
  };

  const refreshNotifications = () => {
    setHasInitialLoad(false);
    setInitialNotifications([]);
    refetch();
  };

  const value: NotificationContextType = {
    notifications: allNotifications,
    unreadCount,
    isLoading: isLoading && !hasInitialLoad,
    error: isError ? error?.message || "Failed to fetch notifications" : null,
    refreshNotifications,
    deleteNotification,
    markAsSeen,
    markAllAsSeen,
    clearAllNotifications,
    isDeletingNotification: deleteNotificationMutation.isPending,
    isMarkingAsSeen: markAsSeenMutation.isPending,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
