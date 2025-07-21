import { useCallback, RefObject, Dispatch, SetStateAction } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationObject } from "@/types/entities/notification.entity";

export const useNofifications = (
  ws: RefObject<WebSocket | null>,
  setNotifications: Dispatch<SetStateAction<NotificationObject[]>>,
  setUnreadNotificationCount: Dispatch<SetStateAction<number>>
) => {
  const { user } = useAuth();
  const sendNotification = useCallback(
    (
      notificationType: string,
      to?: number,
      messageId?: number,
      postId?: number,
      commentId?: number,
      groupId?: number
    ) => {
      if (ws.current?.readyState === WebSocket.OPEN && user) {
        const notificationData = {
          to,
          notification_type: notificationType,
          ...(messageId && { message_id: messageId }),
          ...(postId && { post_id: postId }),
          ...(commentId && { comment_id: commentId }),
          ...(groupId && { group_id: groupId }),
        };
        const message = {
          Type: "notification",
          From: user.id,
          To: to,
          Text: JSON.stringify(notificationData),
          Timestamp: new Date().toISOString(),
        };
        ws.current.send(JSON.stringify(message));
      }
    },
    [user, ws]
  );
  const markNotificationAsSeen = useCallback(
    (notificationId: number) => {
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, seen: true } : notif
        )
      );
      setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
    },
    [setNotifications, setUnreadNotificationCount]
  );
  const markAllNotificationsAsSeen = useCallback(() => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, seen: true })));
    setUnreadNotificationCount(0);
  }, [setNotifications, setUnreadNotificationCount]);
  return {
    sendNotification,
    markNotificationAsSeen,
    markAllNotificationsAsSeen,
  };
};
