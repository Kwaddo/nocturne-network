import { useState, useCallback, RefObject } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage, UserListEntry } from "@/types/websocket";
import {
  ChatMessageDto,
  UserListUpdateDto,
  TypingDto,
} from "@/types/dto/websocket.dto";
import { chatClient } from "@/lib/api/clients";
import { GetMessagesRequest } from "@/types/dto/chat.dto";

export const useWebSocketChat = (ws: RefObject<WebSocket | null>) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());

  const handleChatMessage = useCallback((data: ChatMessageDto) => {
    const message: WSMessage = {
      type: "chat",
      from: data.from,
      to: data.to,
      text: data.text,
      timestamp: new Date(data.timestamp),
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
  }, []);

  const handleUserListUpdate = useCallback((data: UserListUpdateDto) => {
    setUsers(data.users || []);
  }, []);

  const handleTyping = useCallback(
    (data: TypingDto) => {
      const typingFrom = data.from;
      const typingTo = data.to;
      const isTypingNow = data.isTyping;

      if (typingTo === user?.id) {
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
    },
    [user?.id]
  );

  const sendMessage = useCallback(
    (to: number, text: string) => {
      if (ws.current?.readyState === WebSocket.OPEN && user && text.trim()) {
        const message = {
          type: "chat",
          from: user.id,
          to: to,
          text: text.trim(),
          timestamp: new Date().toISOString(),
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
    [user, ws]
  );

  const sendTyping = useCallback(
    (to: number, isTyping: boolean) => {
      if (ws.current?.readyState === WebSocket.OPEN && user) {
        const typingMessage = {
          type: "typing",
          From: user.id,
          To: to,
          IsTyping: isTyping,
          Timestamp: new Date().toISOString(),
        };

        ws.current.send(JSON.stringify(typingMessage));
      }
    },
    [user, ws]
  );

  const isUserTyping = useCallback(
    (userId: number): boolean => {
      return typingUsers.has(userId);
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

  const resetChatState = useCallback(() => {
    setMessages([]);
    setUsers([]);
    setTypingUsers(new Set());
  }, []);

  return {
    messages,
    users,
    typingUsers,
    sendMessage,
    sendTyping,
    isUserTyping,
    getMessagesForUser,
    handleChatMessage,
    handleUserListUpdate,
    handleTyping,
    resetChatState,
  };
};
