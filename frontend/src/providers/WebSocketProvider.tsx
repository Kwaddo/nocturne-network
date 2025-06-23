import { useEffect, useRef, useState, useCallback, FC, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { WSMessage, UserListEntry } from "@/types/websocket";

const WebSocketProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectTimeout = useRef<NodeJS.Timeout | undefined>(undefined);
  const isConnecting = useRef(false);
  const userIdRef = useRef<number | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());

  useEffect(() => {
    userIdRef.current = user?.id || null;
  }, [user?.id]);

  const cleanup = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = undefined;
    }
    if (ws.current) {
      ws.current.close(1000, "Cleanup");
      ws.current = null;
    }
    isConnecting.current = false;
    setIsConnected(false);
  }, []);

  const connect = useCallback(() => {
    if (isConnecting.current || !isAuthenticated || !user) {
      return;
    }

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      return;
    }

    isConnecting.current = true;
    cleanup();

    try {
      console.log("Creating WebSocket connection...");
      ws.current = new WebSocket(`ws://localhost:8080/ws`);

      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
        isConnecting.current = false;
        console.log("WebSocket connected successfully");
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket message received:", data);

          if (data.type === "user_list_update") {
            const userList = data.users || [];
            console.log("Raw user list from backend:", userList);

            const normalizedUsers: UserListEntry[] = userList.map(
              (u: {
                username: string;
                user_id: number;
                online: boolean;
                lastMessageTime: Date;
              }) => {
                const normalizedUser = {
                  user_id: u.user_id,
                  username: u.username,
                  online: u.online,
                  lastMessageTime: u.lastMessageTime,
                };
                console.log("Normalized user:", normalizedUser);
                return normalizedUser;
              }
            );

            console.log("Setting normalized users:", normalizedUsers);
            setUsers(normalizedUsers);
          } else if (data.Type === "chat") {
            const message: WSMessage = {
              type: "chat",
              from: data.From,
              to: data.To,
              text: data.Text,
              timestamp: new Date(data.Timestamp),
            };

            console.log("Received chat message:", message);

            if (
              message.from &&
              message.to &&
              message.from !== 0 &&
              message.to !== 0
            ) {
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

                if (!isDuplicate) {
                  console.log("Adding new message to state");
                  return [...prev, message];
                } else {
                  console.log("Duplicate message detected, not adding");
                  return prev;
                }
              });
            } else {
              console.warn("Invalid message - missing from/to:", message);
            }
          } else if (data.Type === "typing") {
            const typingFrom = data.From;
            const typingTo = data.To;
            const isTypingNow = data.Text === "true";

            console.log(
              `Typing indicator - From: ${typingFrom}, To: ${typingTo}, Typing: ${isTypingNow}`
            );
            console.log(`Current user ID: ${userIdRef.current}`);

            if (typingTo === userIdRef.current) {
              setTypingUsers((prev) => {
                const newSet = new Set(prev);
                if (isTypingNow) {
                  newSet.add(typingFrom);
                  console.log(`Added ${typingFrom} to typing users`);
                } else {
                  newSet.delete(typingFrom);
                  console.log(`Removed ${typingFrom} from typing users`);
                }
                console.log("Current typing users:", Array.from(newSet));
                return newSet;
              });

              if (isTypingNow) {
                setTimeout(() => {
                  setTypingUsers((prev) => {
                    const newSet = new Set(prev);
                    if (newSet.has(typingFrom)) {
                      newSet.delete(typingFrom);
                      console.log(
                        `Auto-cleared typing indicator for user ${typingFrom}`
                      );
                    }
                    return newSet;
                  });
                }, 3000);
              }
            } else {
              console.log(`Typing indicator not for current user - ignoring`);
            }
          } else {
            console.log("Unknown message type:", data);
          }
        } catch (error) {
          console.error(
            "Error parsing WebSocket message:",
            error,
            "Raw data:",
            event.data
          );
        }
      };

      ws.current.onclose = (event) => {
        setIsConnected(false);
        isConnecting.current = false;
        console.log("WebSocket closed:", event.code, event.reason);

        setTypingUsers(new Set());

        if (
          event.code !== 1000 &&
          event.code !== 1001 &&
          reconnectAttempts.current < maxReconnectAttempts &&
          isAuthenticated &&
          user
        ) {
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttempts.current),
            30000
          );
          console.log(
            `Reconnecting in ${delay}ms (attempt ${
              reconnectAttempts.current + 1
            })`
          );

          reconnectTimeout.current = setTimeout(() => {
            reconnectAttempts.current++;
            connect();
          }, delay);
        }
      };

      ws.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        setIsConnected(false);
        isConnecting.current = false;
      };
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
      isConnecting.current = false;
    }
  }, [isAuthenticated, user, cleanup]);

  useEffect(() => {
    let mounted = true;

    if (isAuthenticated && user && mounted) {
      const timer = setTimeout(() => {
        if (mounted) {
          connect();
        }
      }, 100);

      return () => {
        clearTimeout(timer);
      };
    } else {
      cleanup();
      setMessages([]);
      setUsers([]);
      setTypingUsers(new Set());
    }

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, user?.id, connect, cleanup, user]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const sendMessage = useCallback((to: number, text: string) => {
    if (
      ws.current &&
      ws.current.readyState === WebSocket.OPEN &&
      userIdRef.current &&
      to &&
      text.trim()
    ) {
      const message = {
        Type: "chat",
        From: userIdRef.current,
        To: to,
        Text: text.trim(),
        Timestamp: new Date().toISOString(),
      };

      console.log("Sending message:", message);
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn("Cannot send message - WebSocket not ready", {
        wsReady: ws.current?.readyState === WebSocket.OPEN,
        hasUser: !!userIdRef.current,
        to,
        textLength: text?.length,
      });
    }
  }, []);

  const sendTyping = useCallback((to: number, isTyping: boolean) => {
    if (
      ws.current &&
      ws.current.readyState === WebSocket.OPEN &&
      userIdRef.current &&
      to
    ) {
      const message = {
        Type: "typing",
        From: userIdRef.current,
        To: to,
        Text: isTyping.toString(),
        Timestamp: new Date().toISOString(),
      };

      console.log("Sending typing indicator:", message);
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn("Cannot send typing indicator - WebSocket not ready");
    }
  }, []);

  const getMessagesForUser = useCallback(
    (userId: number) => {
      if (!userIdRef.current || !userId) {
        console.log("getMessagesForUser - missing user info:", {
          currentUser: userIdRef.current,
          targetUser: userId,
        });
        return [];
      }

      const filteredMessages = messages.filter(
        (msg) =>
          (msg.from === userIdRef.current && msg.to === userId) ||
          (msg.from === userId && msg.to === userIdRef.current)
      );

      const sortedMessages = filteredMessages.sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      console.log(
        `Messages for user ${userId}:`,
        sortedMessages.length,
        "messages"
      );
      return sortedMessages;
    },
    [messages]
  );

  const reconnect = useCallback(() => {
    console.log("Manual reconnection triggered");
    reconnectAttempts.current = 0;
    cleanup();
    setTimeout(connect, 100);
  }, [connect, cleanup]);

  const value: WebSocketContextType = {
    isConnected,
    messages,
    users,
    typingUsers,
    sendMessage,
    sendTyping,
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
