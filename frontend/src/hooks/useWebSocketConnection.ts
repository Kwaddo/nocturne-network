import { useRef, useState, useCallback, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage, UserListEntry } from "@/types/websocket";
import { NotificationObject } from "@/types/entities/notification.entity";
export const useWebSocketConnection = () => {
  const { user, isAuthenticated } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | undefined>(undefined);
  const reconnectAttempts = useRef(0);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());
  const [notifications, setNotifications] = useState<NotificationObject[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const connect = useCallback(() => {
    if (!isAuthenticated || !user || ws.current?.readyState === WebSocket.OPEN)
      return;
    try {
      ws.current = new WebSocket("ws://localhost:8080/ws");
      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
      };
      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "user_list_update") {
            setUsers(data.users || []);
          } else if (data.type === "typing") {
            const typingFrom = data.from;
            const typingTo = data.to;
            const isTypingNow = data.isTyping;
            if (typingTo === user.id) {
              setTypingUsers((prev) => {
                const newSet = new Set(prev);
                if (isTypingNow) {
                  newSet.add(typingFrom);
                } else {
                  newSet.delete(typingFrom);
                }
                return newSet;
              });
              if (isTypingNow) {
                setTimeout(() => {
                  setTypingUsers((prev) => {
                    const newSet = new Set(prev);
                    if (newSet.has(typingFrom)) {
                      newSet.delete(typingFrom);
                    }
                    return newSet;
                  });
                }, 3000);
              }
            }
          } else if (data.type === "notification") {
            const notification: NotificationObject = {
              id: data.id,
              user_id: data.user_id,
              type: data.notification_type,
              from_username: data.from_username,
              from_user_id: data.from_user_id,
              message_id: data.message_id,
              post_id: data.post_id,
              comment_id: data.comment_id,
              group_id: data.group_id,
              created_at: data.created_at,
              seen: data.seen,
            };
            setNotifications((prev) => [notification, ...prev].slice(0, 100));
            setUnreadNotificationCount((prev) => prev + 1);
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        setTypingUsers(new Set());

        if (reconnectAttempts.current < 5 && isAuthenticated) {
          reconnectAttempts.current++;
          reconnectTimer.current = setTimeout(
            connect,
            1000 * reconnectAttempts.current
          );
        }
      };

      ws.current.onerror = () => setIsConnected(false);
    } catch (error) {
      console.error("WebSocket connection failed:", error);
    }
  }, [isAuthenticated, user]);

  const cleanup = useCallback(() => {
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }
    setIsConnected(false);
  }, []);

  const reconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    cleanup();
    setTimeout(connect, 100);
  }, [cleanup, connect]);

  useEffect(() => {
    if (isAuthenticated && user) {
      connect();
    } else {
      cleanup();
      setMessages([]);
      setUsers([]);
      setTypingUsers(new Set());
      setNotifications([]);
      setUnreadNotificationCount(0);
    }

    return cleanup;
  }, [isAuthenticated, user?.id, connect, cleanup, user]);

  return {
    ws,
    isConnected,
    messages,
    users,
    typingUsers,
    notifications,
    unreadNotificationCount,
    setMessages,
    setNotifications,
    setUnreadNotificationCount,
    setTypingUsers,
    reconnect,
  };
};
