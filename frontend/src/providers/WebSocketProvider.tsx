import { useEffect, useRef, useState, useCallback, FC, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { WSMessage, UserListEntry } from "@/types/websocket";
import { chatClient } from "@/lib/api/clients";
import { NotificationObject } from "@/types/entities/notification.entity";
import { GetMessagesRequest } from "@/types/dto/chat.dto";

const WebSocketProvider: FC<{ children: ReactNode }> = ({ children }) => {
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
          } else if (data.Type === "chat") {
            const message: WSMessage = {
              type: "chat",
              from: data.from,
              to: data.to,
              text: data.text,
              timestamp: new Date(data.Timestamp),
            };

            setMessages((prev) => {
              const exists = prev.some(
                (msg) =>
                  msg.from === message.from &&
                  msg.to === message.to &&
                  msg.text === message.text &&
                  Math.abs(
                    new Date(msg.timestamp).getTime() -
                      new Date(message.timestamp).getTime()
                  ) < 2000
              );

              const newMessages = exists ? prev : [...prev, message];
              return newMessages.slice(-100);
            });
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

  const sendNotification = useCallback(
    (
      to: number,
      notificationType: string,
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
    [user]
  );

  const sendMessage = useCallback(
    (to: number, text: string) => {
      if (ws.current?.readyState === WebSocket.OPEN && user && text.trim()) {
        const message = {
          Type: "chat",
          From: user.id,
          To: to,
          Text: text.trim(),
          Timestamp: new Date().toISOString(),
        };

        const localMessage: WSMessage = {
          type: "chat",
          from: user.id,
          to: to,
          text: text.trim(),
          timestamp: new Date(),
        };

        setMessages((prev) => {
          const exists = prev.some(
            (msg) =>
              msg.from === localMessage.from &&
              msg.to === localMessage.to &&
              msg.text === localMessage.text &&
              Math.abs(
                new Date(msg.timestamp).getTime() -
                  new Date(localMessage.timestamp).getTime()
              ) < 2000
          );
          return exists ? prev : [...prev, localMessage];
        });

        try {
          ws.current.send(JSON.stringify(message));

          sendNotification(
            to,
            "MESSAGE",
            undefined,
            undefined,
            undefined,
            undefined
          );
        } catch (error) {
          console.error("Failed to send message:", error);

          setMessages((prev) =>
            prev.filter(
              (msg) =>
                !(
                  msg.from === localMessage.from &&
                  msg.to === localMessage.to &&
                  msg.text === localMessage.text &&
                  Math.abs(
                    new Date(msg.timestamp).getTime() -
                      new Date(localMessage.timestamp).getTime()
                  ) < 2000
                )
            )
          );
        }
      }
    },
    [user, sendNotification]
  );

  const sendTyping = useCallback(
    (to: number, isTyping: boolean) => {
      if (ws.current?.readyState === WebSocket.OPEN && user) {
        const typingMessage = {
          Type: "typing",
          From: user.id,
          To: to,
          IsTyping: isTyping,
          Timestamp: new Date().toISOString(),
        };

        ws.current.send(JSON.stringify(typingMessage));
      }
    },
    [user]
  );

  const removeNotification = useCallback((notificationId: number) => {
    setNotifications((prev) =>
      prev.filter((notif) => notif.id !== notificationId)
    );

    setNotifications((prev) => {
      const removedNotif = prev.find((notif) => notif.id === notificationId);
      if (removedNotif && !removedNotif.seen) {
        setUnreadNotificationCount((count) => Math.max(0, count - 1));
      }
      return prev.filter((notif) => notif.id !== notificationId);
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadNotificationCount(0);
  }, []);

  const markNotificationAsSeen = useCallback((notificationId: number) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, seen: true } : notif
      )
    );

    setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
  }, []);

  const isUserTyping = useCallback(
    (userId: number): boolean => {
      const result = typingUsers.has(userId);
      return result;
    },
    [typingUsers]
  );

  const getMessagesForUser = useCallback(
    async (
      userId: number,
      page: number = 1
    ): Promise<{
      messages: WSMessage[];
      pagination: {
        current_page: number;
        total_pages: number;
        total_messages: number;
        has_next: boolean;
      };
    }> => {
      if (!user || !userId) {
        return {
          messages: [],
          pagination: {
            current_page: 1,
            total_pages: 0,
            total_messages: 0,
            has_next: false,
          },
        };
      }

      const realtimeMessages =
        page === 1
          ? messages.filter(
              (msg) =>
                (msg.from === user.id && msg.to === userId) ||
                (msg.from === userId && msg.to === user.id)
            )
          : [];

      try {
        const response = (await chatClient.getAllMessages.query({
          query: {
            user_id: userId.toString(),
            page: page.toString(),
          },
        })) as { body: GetMessagesRequest; status: number };

        if (response.status === 200) {
          const apiMessages = (response.body?.messages || [])
            .filter((msg: WSMessage) => msg.type === "chat")
            .map((msg: WSMessage) => ({
              type: "chat" as const,
              from: msg.from,
              to: msg.to,
              text: msg.text,
              timestamp: new Date(msg.timestamp),
            }));

          let allMessages = apiMessages;
          if (page === 1) {
            const uniqueRealtimeMessages = realtimeMessages
              .filter((msg) => msg.type === "chat")
              .filter(
                (realtimeMsg) =>
                  !apiMessages.some(
                    (apiMsg) =>
                      apiMsg.from === realtimeMsg.from &&
                      apiMsg.to === realtimeMsg.to &&
                      apiMsg.text === realtimeMsg.text &&
                      Math.abs(
                        new Date(apiMsg.timestamp).getTime() -
                          new Date(realtimeMsg.timestamp).getTime()
                      ) < 2000
                  )
              )
              .map((msg) => ({
                type: "chat" as const,
                from: msg.from,
                to: msg.to,
                text: msg.text,
                timestamp: msg.timestamp,
              }));

            allMessages = [...apiMessages, ...uniqueRealtimeMessages].sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );
          }

          return {
            messages: allMessages,
            pagination: response.body?.pagination || {
              current_page: page,
              total_pages: 1,
              total_messages: allMessages.length,
              has_next: false,
            },
          };
        } else {
          throw new Error(`Failed to fetch messages: ${response.status}`);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);

        return {
          messages: realtimeMessages.sort(
            (a, b) =>
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          ),
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_messages: realtimeMessages.length,
            has_next: false,
          },
        };
      }
    },
    [user, messages]
  );

  const reconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    cleanup();
    setTimeout(connect, 100);
  }, [cleanup, connect]);

  const value: WebSocketContextType = {
    isConnected,
    messages,
    users,
    typingUsers,
    notifications,
    unreadNotificationCount,
    sendMessage,
    sendNotification,
    sendTyping,
    isTyping: isUserTyping,
    getMessagesForUser,
    clearNotifications,
    reconnect,
    markNotificationAsSeen,
    removeNotification,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export default WebSocketProvider;
