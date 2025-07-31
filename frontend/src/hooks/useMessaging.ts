import { useCallback, RefObject, Dispatch, SetStateAction } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage, UserChatHistory } from "@/types/entities/websocket.entity";

export const useMessaging = (
  ws: RefObject<WebSocket | null>,
  setMessages: Dispatch<SetStateAction<WSMessage[]>>,
  setUserChatHistories: Dispatch<SetStateAction<Map<number, UserChatHistory>>>,
  setGroupChatHistories: Dispatch<SetStateAction<Map<number, UserChatHistory>>>,
  sendNotification: (
    notificationType: string,
    to?: number,
    messageId?: number,
    postId?: number,
    commentId?: number,
    groupId?: number
  ) => void
) => {
  const { user } = useAuth();

  const sendMessage = useCallback(
    (to: number, text: string, isGroup: boolean = false) => {
      if (ws.current?.readyState !== WebSocket.OPEN || !user || !text.trim()) {
        return;
      }

      const now = new Date();
      if (isGroup) {
        const message = {
          Type: "group_chat",
          From: user.id,
          Username: user.username,
          To: to,
          Text: text.trim(),
          Avatar: user.avatar || "",
          Timestamp: now.toISOString(),
        };

        const localMessage: WSMessage = {
          type: "group_chat",
          from: user.id,
          to: to,
          text: text.trim(),
          timestamp: now,
          username: user.username,
          avatar: user.avatar || "",
        };

        // Update local group chat history immediately
        setGroupChatHistories((prev) => {
          const newHistories = new Map(prev);
          const currentHistory = newHistories.get(to) || {
            messages: [],
            currentPage: 1,
            totalPages: 1,
            hasMore: false,
            isLoading: false,
            hasInitialLoad: true,
          };
          const updatedHistory = {
            ...currentHistory,
            messages: [...currentHistory.messages, localMessage].sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            ),
          };
          newHistories.set(to, updatedHistory);
          return newHistories;
        });

        try {
          ws.current.send(JSON.stringify(message));
        } catch (error) {
          console.error("Failed to send group chat message:", error);
        }
      } else {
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

        try {
          ws.current.send(JSON.stringify(message));
          sendNotification("MESSAGE", to);
        } catch (error) {
          console.error("Failed to send message:", error);
        }
      }
    },
    [
      user,
      ws,
      setMessages,
      setUserChatHistories,
      setGroupChatHistories,
      sendNotification,
    ]
  );

  const sendTyping = useCallback(
    (to: number, isTyping: boolean) => {
      if (ws.current?.readyState !== WebSocket.OPEN || !user) {
        return;
      }

      const typingMessage = {
        Type: "typing",
        From: user.id,
        To: to,
        IsTyping: isTyping,
        Timestamp: new Date().toISOString(),
      };

      try {
        ws.current.send(JSON.stringify(typingMessage));
      } catch (error) {
        console.error("Failed to send typing indicator:", error);
      }
    },
    [user, ws]
  );

  return {
    sendMessage,
    sendTyping,
  };
};
