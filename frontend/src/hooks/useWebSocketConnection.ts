import { useRef, useState, useCallback, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage, UserListEntry } from "@/types/websocket";
import { NotificationObject } from "@/types/entities/notification.entity";
import {
  ChatMessageDto,
  NotificationDto,
  TypingDto,
} from "@/types/dto/websocket.dto";

const WS_URL = "ws://localhost:8080/ws";
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY_MS = 1000;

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

  const handleChatMessage = useCallback((data: ChatMessageDto) => {
    const message: WSMessage = {
      type: "chat",
      from: data.from,
      to: data.to,
      text: data.text,
      timestamp: new Date(data.timestamp),
    };

    setMessages((prev) => {
      const isDuplicate = prev.some(
        (msg) =>
          msg.from === message.from &&
          msg.to === message.to &&
          msg.text === message.text &&
          Math.abs(
            new Date(msg.timestamp).getTime() -
              new Date(message.timestamp).getTime()
          ) < 2000
      );

      return isDuplicate ? prev : [...prev, message].slice(-100);
    });
  }, []);

  const handleTypingMessage = useCallback(
    (data: TypingDto) => {
      const { from: typingFrom, to: typingTo, isTyping } = data;

      if (typingTo !== user?.id) return;

      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        if (isTyping) {
          newSet.add(typingFrom);
        } else {
          newSet.delete(typingFrom);
        }
        return newSet;
      });

      if (isTyping) {
        setTimeout(() => {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(typingFrom);
            return newSet;
          });
        }, 3000);
      }
    },
    [user?.id]
  );

  const handleNotificationMessage = useCallback((data: NotificationDto) => {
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
  }, []);

  const processMessage = useCallback(
    (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "user_list_update":
            setUsers(data.users || []);
            break;
          case "typing":
            handleTypingMessage(data);
            break;
          case "notification":
            handleNotificationMessage(data);
            break;
          case "chat":
            handleChatMessage(data);
            break;
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    },
    [handleChatMessage, handleTypingMessage, handleNotificationMessage]
  );

  const cleanup = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
    }
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }
    setIsConnected(false);
  }, []);

  const connect = useCallback(() => {
    if (
      !isAuthenticated ||
      !user ||
      ws.current?.readyState === WebSocket.OPEN
    ) {
      return;
    }

    try {
      ws.current = new WebSocket(WS_URL);

      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
      };

      ws.current.onmessage = processMessage;

      ws.current.onclose = () => {
        setIsConnected(false);
        setTypingUsers(new Set());

        if (
          reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS &&
          isAuthenticated
        ) {
          reconnectAttempts.current++;
          reconnectTimer.current = setTimeout(
            connect,
            RECONNECT_DELAY_MS * reconnectAttempts.current
          );
        }
      };

      ws.current.onerror = () => setIsConnected(false);
    } catch (error) {
      console.error("WebSocket connection failed:", error);
    }
  }, [isAuthenticated, user, processMessage]);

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
