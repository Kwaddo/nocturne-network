import { useEffect, useRef, useState, useCallback, FC, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { WSMessage, UserListEntry, UserChatHistory } from "@/types/websocket";
import { chatClient } from "@/lib/api/clients";
import { GetMessagesRequest } from "@/types/dto/chat.dto";

function isDuplicateMessage(a: WSMessage, b: WSMessage): boolean {
  return (
    a.from === b.from &&
    a.to === b.to &&
    a.text === b.text &&
    Math.abs(
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    ) < 2000
  );
}

const WebSocketProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | undefined>(undefined);
  const reconnectAttempts = useRef(0);

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());

  const [userChatHistories, setUserChatHistories] = useState<
    Map<number, UserChatHistory>
  >(new Map());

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
          } else if (data.type === "chat") {
            const message: WSMessage = {
              type: "chat",
              from: data.from,
              to: data.to,
              text: data.text,
              timestamp: new Date(data.timestamp),
            };

            setMessages((prev) => {
              const exists = prev.some((msg) =>
                isDuplicateMessage(msg, message)
              );
              const newMessages = exists ? prev : [...prev, message];
              return newMessages.slice(-100);
            });

            const otherUserId =
              message.from === user.id ? message.to : message.from;
            setUserChatHistories((prev) => {
              const newHistories = new Map(prev);
              const currentHistory = newHistories.get(otherUserId);

              if (currentHistory) {
                const exists = currentHistory.messages.some((msg) =>
                  isDuplicateMessage(msg, message)
                );
                if (!exists) {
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
              }

              return newHistories;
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
      setUserChatHistories(new Map());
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

        setMessages((prev) => [...prev, localMessage].slice(-100));

        setUserChatHistories((prev) => {
          const newHistories = new Map(prev);
          const currentHistory = newHistories.get(to);

          if (currentHistory) {
            const updatedHistory = {
              ...currentHistory,
              messages: [...currentHistory.messages, localMessage].sort(
                (a, b) =>
                  new Date(a.timestamp).getTime() -
                  new Date(b.timestamp).getTime()
              ),
            };
            newHistories.set(to, updatedHistory);
          }

          return newHistories;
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
      return typingUsers.has(userId);
    },
    [typingUsers]
  );

  const loadMessagesForUser = useCallback(
    async (userId: number, page: number = 1, loadMore: boolean = false) => {
      if (!user || !userId) return;

      setUserChatHistories((prev) => {
        const newHistories = new Map(prev);
        const currentHistory = newHistories.get(userId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
        };

        newHistories.set(userId, {
          ...currentHistory,
          isLoading: true,
        });

        return newHistories;
      });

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

          setUserChatHistories((prev) => {
            const newHistories = new Map(prev);
            const currentHistory = newHistories.get(userId) || {
              messages: [],
              currentPage: 0,
              totalPages: 0,
              hasMore: false,
              isLoading: false,
            };

            let updatedMessages: WSMessage[];

            if (loadMore) {
              const existingMessages = currentHistory.messages;
              const newMessages = apiMessages.filter(
                (apiMsg) =>
                  !existingMessages.some((existing) =>
                    isDuplicateMessage(existing, apiMsg)
                  )
              );
              updatedMessages = [...newMessages, ...existingMessages];
            } else {
              updatedMessages = apiMessages;
            }

            updatedMessages.sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );

            const updatedHistory: UserChatHistory = {
              messages: updatedMessages,
              currentPage: response.body?.pagination?.current_page || page,
              totalPages: response.body?.pagination?.total_pages || 1,
              hasMore: response.body?.pagination?.has_next || false,
              isLoading: false,
            };

            newHistories.set(userId, updatedHistory);
            return newHistories;
          });
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);

        setUserChatHistories((prev) => {
          const newHistories = new Map(prev);
          const currentHistory = newHistories.get(userId);
          if (currentHistory) {
            newHistories.set(userId, {
              ...currentHistory,
              isLoading: false,
            });
          }
          return newHistories;
        });
      }
    },
    [user]
  );

  const getUserChatHistory = useCallback(
    (userId: number): UserChatHistory => {
      return (
        userChatHistories.get(userId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
        }
      );
    },
    [userChatHistories]
  );

  const loadMoreMessages = useCallback(
    async (userId: number) => {
      const history = getUserChatHistory(userId);
      if (history.hasMore && !history.isLoading) {
        await loadMessagesForUser(userId, history.currentPage + 1, true);
      }
    },
    [getUserChatHistory, loadMessagesForUser]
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
      const history = getUserChatHistory(userId);

      if (page === 1 && history.messages.length === 0) {
        await loadMessagesForUser(userId, 1, false);
        const updatedHistory = getUserChatHistory(userId);
        return {
          messages: updatedHistory.messages,
          pagination: {
            current_page: updatedHistory.currentPage,
            total_pages: updatedHistory.totalPages,
            total_messages: updatedHistory.messages.length,
            has_next: updatedHistory.hasMore,
          },
        };
      }

      return {
        messages: history.messages,
        pagination: {
          current_page: history.currentPage,
          total_pages: history.totalPages,
          total_messages: history.messages.length,
          has_next: history.hasMore,
        },
      };
    },
    [getUserChatHistory, loadMessagesForUser]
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
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
    reconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export default WebSocketProvider;
