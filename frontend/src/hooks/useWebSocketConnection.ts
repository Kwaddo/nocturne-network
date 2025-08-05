import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  WSMessage,
  UserListEntry,
  UserChatHistory,
} from "@/types/entities/websocket.entity";
import {
  ChatMessageDto,
  GroupChatMessageDto,
  NotificationDto,
  TypingDto,
} from "@/types/dto/websocket.dto";
import { NotificationObject } from "@/types/entities/notification.entity";
import { isDuplicateMessage } from "@/lib/utils";
import { toast } from "sonner";

const WS_URL = "wss://localhost:8080/ws";
const MAX_RECONNECT_ATTEMPTS = 5;
const MAX_MESSAGES = 100;

export const useWebSocketConnection = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | undefined>(undefined);
  const reconnectAttempts = useRef(0);

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());
  const [notifications, setNotifications] = useState<NotificationObject[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [userChatHistories, setUserChatHistories] = useState<
    Map<number, UserChatHistory>
  >(new Map());
  const [groupChatHistories, setGroupChatHistories] = useState<
    Map<number, UserChatHistory>
  >(new Map());

  const [unreadMessages, setUnreadMessages] = useState<Set<string>>(new Set());
  const [activeChatUserId, setActiveChatUserId] = useState<number | null>(null);
  const [activeGroupChatId, setActiveGroupChatId] = useState<number | null>(
    null
  );
  const [forcedLogout, setForcedLogout] = useState(false);

  const unreadMessageCount = useMemo(() => {
    return unreadMessages.size;
  }, [unreadMessages]);

  const markMessagesAsRead = useCallback(
    (userId?: number, groupId?: number) => {
      setUnreadMessages((prev) => {
        const newUnreadMessages = new Set(prev);

        if (userId) {
          const messagesToRemove = Array.from(prev).filter((messageId) => {
            const [from] = messageId.split("-");
            return parseInt(from) === userId;
          });
          messagesToRemove.forEach((messageId) =>
            newUnreadMessages.delete(messageId)
          );
        }

        if (groupId) {
          const messagesToRemove = Array.from(prev).filter((messageId) => {
            const parts = messageId.split("-");
            const to = parseInt(parts[1]);
            return to === groupId;
          });
          messagesToRemove.forEach((messageId) =>
            newUnreadMessages.delete(messageId)
          );
        }

        return newUnreadMessages;
      });
    },
    []
  );

  const handleChatMessage = useCallback(
    (data: ChatMessageDto) => {
      const message: WSMessage = {
        type: "chat",
        from: data.from,
        to: data.to,
        text: data.text,
        timestamp: new Date(data.timestamp),
      };

      setMessages((prev) => {
        const exists = prev.some((msg) => isDuplicateMessage(msg, message));
        const newMessages = exists ? prev : [...prev, message];
        return newMessages.slice(-MAX_MESSAGES);
      });

      const otherUserId = message.from === user?.id ? message.to : message.from;
      setUserChatHistories((prev) => {
        if (typeof otherUserId !== "number") {
          return prev;
        }
        const newHistories = new Map(prev);
        const currentHistory = newHistories.get(otherUserId);

        if (currentHistory) {
          const updatedHistory = {
            ...currentHistory,
            messages: [...currentHistory.messages, message].sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            ),
          };
          newHistories.set(otherUserId, updatedHistory);
        }

        return newHistories;
      });

      if (message.from !== user?.id && message.from !== activeChatUserId) {
        const messageId = `${message.from}-${
          message.to
        }-${message.timestamp.getTime()}`;
        setUnreadMessages((prev) => new Set(prev).add(messageId));
      }
    },
    [user, activeChatUserId]
  );

  const handleGroupChatMessage = useCallback((data: GroupChatMessageDto) => {
    const message: WSMessage = {
      type: "group_chat",
      from: data.from,
      to: data.to,
      text: data.text,
      timestamp: new Date(data.timestamp),
      username: data.username,
      avatar: data.avatar,
    };

    setGroupChatHistories((prev) => {
      if (typeof message.to !== "number") {
        return prev;
      }
      const newHistories = new Map(prev);
      const currentHistory = newHistories.get(message.to) || {
        messages: [],
        currentPage: 1,
        totalPages: 1,
        hasMore: false,
        isLoading: false,
        hasInitialLoad: false,
      };

      const updatedHistory = {
        ...currentHistory,
        messages: [...currentHistory.messages, message].sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        ),
      };
      newHistories.set(message.to, updatedHistory);

      return newHistories;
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
      accepted: data.accepted,
    };

    setNotifications((prev) => [notification, ...prev].slice(0, MAX_MESSAGES));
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
          case "chat":
            handleChatMessage(data);
            break;
          case "error":
            toast.error(data.message || "An error occurred");
            break;
          case "group_chat":
            handleGroupChatMessage(data);
            break;
          case "typing":
            handleTypingMessage(data);
            break;
          case "notification":
            handleNotificationMessage(data);
            break;
          case "force_logout":
            setForcedLogout(true);
            toast.error("Multiple sessions detected. Please log in again.");
            logout();
            break;
          default:
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    },
    [
      handleChatMessage,
      handleGroupChatMessage,
      handleTypingMessage,
      handleNotificationMessage,
      logout,
    ]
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
      ws.current?.readyState === WebSocket.OPEN ||
      forcedLogout
    ) {
      return;
    }

    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }

    try {
      ws.current = new WebSocket(WS_URL);

      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
      };

      ws.current.onmessage = processMessage;

      ws.current.onclose = (event) => {
        setIsConnected(false);
        setTypingUsers(new Set());

        if (
          !forcedLogout &&
          reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS &&
          isAuthenticated &&
          event.code !== 1000
        ) {
          reconnectAttempts.current++;
          console.log(`Reconnecting... attempt ${reconnectAttempts.current}`);
          reconnectTimer.current = setTimeout(
            connect,
            1000 * reconnectAttempts.current
          );
        }
      };

      ws.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        setIsConnected(false);
      };
    } catch (error) {
      console.error("WebSocket connection failed:", error);
    }
  }, [isAuthenticated, user, processMessage, forcedLogout]);

  const reconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    cleanup();
    setTimeout(connect, 100);
  }, [cleanup, connect]);

  useEffect(() => {
    if (isAuthenticated && user && !forcedLogout) {
      connect();
    } else {
      cleanup();
      setMessages([]);
      setUsers([]);
      setTypingUsers(new Set());
      setNotifications([]);
      setUnreadNotificationCount(0);
      setUserChatHistories(new Map());
      setGroupChatHistories(new Map());
      setUnreadMessages(new Set());
    }

    if (!isAuthenticated) {
      setForcedLogout(false);
    }

    return cleanup;
  }, [isAuthenticated, connect, cleanup, user, forcedLogout]);

  return {
    ws,
    isConnected,
    messages,
    users,
    typingUsers,
    notifications,
    unreadNotificationCount,
    unreadMessageCount,
    userChatHistories,
    groupChatHistories,
    setMessages,
    setNotifications,
    setUnreadNotificationCount,
    setUserChatHistories,
    setGroupChatHistories,
    setTypingUsers,
    markMessagesAsRead,
    setActiveChatUserId,
    setActiveGroupChatId,
    activeChatUserId,
    activeGroupChatId,
    reconnect,
  };
};
