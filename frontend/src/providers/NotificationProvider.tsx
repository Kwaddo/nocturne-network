import { FC, ReactNode, useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { notificationsClient } from "@/lib/api/clients";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useGroups } from "@/contexts/GroupsContext";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import {
  NotificationContext,
  NotificationContextType,
} from "@/contexts/NotificationContext";
import { NotificationObject } from "@/types/entities/notification.entity";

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
  const { handleApiError } = useApiErrorHandler();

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
      handleApiError(error);
      console.error("Mark all as seen error:", error);
      toast.error("Failed to mark all notifications as seen");
    },
  });

  const allNotifications = useMemo(() => {
    const currentInitialNotifications = hasInitialLoad
      ? initialNotifications
      : apiData?.notifications || [];

    const combinedNotifications = [
      ...currentInitialNotifications,
      ...realtimeNotifications,
    ];

    // Remove duplicates based on notification ID
    const uniqueNotifications = combinedNotifications.filter(
      (notification, index, self) =>
        index === self.findIndex((n) => n.id === notification.id)
    );

    return uniqueNotifications.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [hasInitialLoad, initialNotifications, apiData?.notifications, realtimeNotifications]);

  const unreadNotificationCount = useMemo(() => {
    return allNotifications.filter((notification) => !notification.seen).length;
  }, [allNotifications]);

  const value = useMemo<NotificationContextType>(
    () => ({
      notifications: allNotifications,
      unreadCount: unreadNotificationCount,
      isLoading,
      error: error?.message || null,
      refreshNotifications: refetch,
      markAllAsSeen: async () => {
        try {
          await markAllAsSeenMutation.mutateAsync({ body: undefined });
          setNotifications([]);
          setUnreadNotificationCount(0);
          refreshGroups();
          refreshProfileData();
        } catch (error) {
          handleApiError(error);
          console.error("Mark all as seen error:", error);
        }
      },
    }),
    [
      allNotifications,
      unreadNotificationCount,
      isLoading,
      error,
      refetch,
      markAllAsSeenMutation,
      setNotifications,
      setUnreadNotificationCount,
      refreshGroups,
      refreshProfileData,
      handleApiError,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
