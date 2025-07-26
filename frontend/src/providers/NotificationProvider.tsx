import { FC, ReactNode } from "react";
import { notificationsClient } from "@/lib/api/clients";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { NotificationObject } from "@/types/entities/notification.entity";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useGroups } from "@/contexts/GroupsContext";
import { useProfile } from "@/hooks/useProfile";
import { useMemo, useEffect, useState, useCallback } from "react";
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
    markAllNotificationsAsSeen,
    unreadNotificationCount: realtimeUnreadCount,
  } = useWebSocket();
  const { refreshGroups } = useGroups();
  const { refreshProfileData } = useProfile();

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
        accepted: notif.accepted,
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

  const markAllAsSeen = useCallback(async (): Promise<void> => {
    setInitialNotifications((prev) =>
      prev.map((notif) => ({ ...notif, seen: true }))
    );

    markAllNotificationsAsSeen();

    try {
      await markAllAsSeenMutation.mutateAsync({
        body: undefined,
      });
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
  }, [
    markAllNotificationsAsSeen,
    markAllAsSeenMutation,
    apiData?.notifications,
  ]);

  const unreadCount = useMemo(() => {
    const unreadInitialCount = initialNotifications.filter(
      (notif) => !notif.seen
    ).length;

    return unreadInitialCount + realtimeUnreadCount;
  }, [initialNotifications, realtimeUnreadCount]);

  const refreshNotifications = useCallback(() => {
    setHasInitialLoad(false);
    setInitialNotifications([]);
    refetch();
  }, [refetch]);

  const value = useMemo<NotificationContextType>(
    () => ({
      notifications: allNotifications,
      unreadCount,
      isLoading: isLoading && !hasInitialLoad,
      error: isError ? error?.message || "Failed to fetch notifications" : null,
      refreshNotifications,
      markAllAsSeen,
    }),
    [
      allNotifications,
      unreadCount,
      isLoading,
      hasInitialLoad,
      isError,
      error,
      refreshNotifications,
      markAllAsSeen,
    ]
  );

  useEffect(() => {
    if (
      realtimeNotifications.some(
        (notif) =>
          notif.type === "GROUP_JOIN_INVITE" ||
          notif.type === "GROUP_JOIN_REQUEST" ||
          notif.type === "GROUP_INVITE_ACCEPTED" ||
          notif.type === "GROUP_REQUEST_ACCEPTED"
      )
    ) {
      refreshGroups();
    } else if (
      realtimeNotifications.some(
        (notif) =>
          notif.type === "FOLLOW_REQUEST" ||
          notif.type === "FOLLOW_ACCEPTED" ||
          notif.type === "FOLLOW_REJECTED" ||
          notif.type === "FOLLOW"
      )
    ) {
      refreshProfileData();
    }
  }, [realtimeNotifications, refreshGroups, refreshProfileData]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
