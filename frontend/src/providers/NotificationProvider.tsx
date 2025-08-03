import { FC, ReactNode } from "react";
import { notificationsClient } from "@/lib/api/clients";
import { useQuery } from "@tanstack/react-query";
import { NotificationObject } from "@/types/entities/notification.entity";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useGroups } from "@/contexts/GroupsContext";
import { useProfile } from "@/hooks/useProfile";
import { useMemo, useEffect, useState, useCallback } from "react";
import {
  NotificationContext,
  NotificationContextType,
} from "@/contexts/NotificationContext";
import { useQueryClient } from "@tanstack/react-query";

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
    setNotifications,
    setUnreadNotificationCount,
  } = useWebSocket();
  const { refreshGroups } = useGroups();
  const { refreshProfileData } = useProfile();
  const queryClient = useQueryClient();

  const [hasInitialLoad, setHasInitialLoad] = useState(false);
  const [initialNotifications, setInitialNotifications] = useState<
    NotificationObject[]
  >([]);
  const [shouldRefetch, setShouldRefetch] = useState(false);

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
    enabled: !hasInitialLoad || shouldRefetch,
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
    setShouldRefetch(true);

    queryClient.invalidateQueries({
      queryKey: ["notifications"],
    });
  }, [queryClient]);

  // Reset shouldRefetch after successful load
  useEffect(() => {
    if (apiData && shouldRefetch) {
      setShouldRefetch(false);
    }
  }, [apiData, shouldRefetch]);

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
      realtimeNotifications.some((notif) =>
        [
          "GROUP_JOIN_INVITE",
          "GROUP_JOIN_REQUEST",
          "GROUP_INVITE_ACCEPTED",
          "GROUP_REQUEST_ACCEPTED",
        ].includes(notif.type)
      )
    ) {
      refreshGroups();
    }
    if (
      realtimeNotifications.some((notif) =>
        [
          "FOLLOW_REQUEST",
          "FOLLOW_ACCEPTED",
          "FOLLOW_REJECTED",
          "FOLLOW",
        ].includes(notif.type)
      )
    ) {
      refreshProfileData();
    }
    if (
      realtimeNotifications.some((notif) =>
        ["COMMENT", "REACTION"].includes(notif.type)
      )
    ) {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["comments"] });

      realtimeNotifications.forEach((notif) => {
        if (notif.group_id) {
          queryClient.invalidateQueries({
            queryKey: ["groupPosts", notif.group_id],
          });
          if (notif.post_id) {
            queryClient.invalidateQueries({
              queryKey: ["groupComments", notif.group_id, notif.post_id],
            });
          }
        }
      });
    }
    if (realtimeNotifications.some((notif) => notif.type === "UPDATE")) {
      setNotifications([]);
      refetch();
      if (typeof setUnreadNotificationCount === "function") {
        setUnreadNotificationCount(0);
      }
    }
  }, [
    realtimeNotifications,
    refreshGroups,
    refreshProfileData,
    refetch,
    setNotifications,
    setUnreadNotificationCount,
    queryClient,
  ]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
