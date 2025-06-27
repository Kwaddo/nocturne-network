import { useEffect, useRef, useState, useCallback, FC, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { WSMessage, UserListEntry } from "@/types/websocket";
import { chatClient } from "@/lib/api/clients";

const WebSocketProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | undefined>(undefined);
  const reconnectAttempts = useRef(0);

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());

  const [messageCache, setMessageCache] = useState<{
    [key: string]: WSMessage[];
  }>({});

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
              return exists ? prev : [...prev, message];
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
      setMessageCache({});
    }

    return cleanup;
  }, [isAuthenticated, user?.id, connect, cleanup, user]);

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

        ws.current.send(JSON.stringify(message));
      }
    },
    [user]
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

  const isUserTyping = useCallback(
    (userId: number): boolean => {
      const result = typingUsers.has(userId);
      return result;
    },
    [typingUsers]
  );

  const getMessagesForUser = useCallback(
    async (userId: number): Promise<WSMessage[]> => {
      if (!user || !userId) return [];

      const cacheKey = `${user.id}-${userId}`;

      const realtimeMessages = messages.filter(
        (msg) =>
          (msg.from === user.id && msg.to === userId) ||
          (msg.from === userId && msg.to === user.id)
      );

      if (messageCache[cacheKey]) {
        const allMessages = [...messageCache[cacheKey], ...realtimeMessages];
        const uniqueMessages = allMessages.filter(
          (msg, index, arr) =>
            arr.findIndex(
              (m) =>
                m.from === msg.from &&
                m.to === msg.to &&
                m.text === msg.text &&
                Math.abs(
                  new Date(m.timestamp).getTime() -
                    new Date(msg.timestamp).getTime()
                ) < 2000
            ) === index
        );

        return uniqueMessages.sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      }

      try {
        const response = (await chatClient.getAllMessages.query({
          query: { user_id: userId.toString() },
        })) as {
          body: { messages: WSMessage[] };
        };

        const apiMessages = (response.body?.messages || []).map(
          (msg: WSMessage) => ({
            type: "chat" as const,
            from: msg.from,
            to: msg.to,
            text: msg.text,
            timestamp: new Date(msg.timestamp),
          })
        );

        setMessageCache((prev) => ({ ...prev, [cacheKey]: apiMessages }));

        const allMessages = [...apiMessages, ...realtimeMessages];
        const uniqueMessages = allMessages.filter(
          (msg, index, arr) =>
            arr.findIndex(
              (m) =>
                m.from === msg.from &&
                m.to === msg.to &&
                m.text === msg.text &&
                Math.abs(
                  new Date(m.timestamp).getTime() -
                    new Date(msg.timestamp).getTime()
                ) < 2000
            ) === index
        );

        return uniqueMessages.sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      } catch (error) {
        console.error("Failed to fetch messages:", error);

        return realtimeMessages.sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      }
    },
    [user, messages, messageCache]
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
    sendMessage,
    sendTyping,
    isTyping: isUserTyping,
    getMessagesForUser,
    reconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export default WebSocketProvider;
