import { useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage } from "@/types/websocket";

const MESSAGE_DEDUPLICATION_THRESHOLD = 2000;

export const useWebSocketMessaging = (
  ws: React.MutableRefObject<WebSocket | null>,
  setMessages: React.Dispatch<React.SetStateAction<WSMessage[]>>,
  sendNotification: (
    to: number,
    notificationType: string,
    messageId?: number,
    postId?: number,
    commentId?: number,
    groupId?: number
  ) => void
) => {
  const { user } = useAuth();

  const createLocalMessage = useCallback(
    (to: number, text: string): WSMessage => ({
      type: "chat",
      from: user!.id,
      to,
      text: text.trim(),
      timestamp: new Date(),
    }),
    [user]
  );

  const isDuplicateMessage = useCallback(
    (msg1: WSMessage, msg2: WSMessage): boolean => {
      return (
        msg1.from === msg2.from &&
        msg1.to === msg2.to &&
        msg1.text === msg2.text &&
        Math.abs(
          new Date(msg1.timestamp).getTime() -
            new Date(msg2.timestamp).getTime()
        ) < MESSAGE_DEDUPLICATION_THRESHOLD
      );
    },
    []
  );

  const addMessageToState = useCallback(
    (message: WSMessage) => {
      setMessages((prev) => {
        const exists = prev.some((msg) => isDuplicateMessage(msg, message));
        return exists ? prev : [...prev, message];
      });
    },
    [setMessages, isDuplicateMessage]
  );

  const removeMessageFromState = useCallback(
    (message: WSMessage) => {
      setMessages((prev) =>
        prev.filter((msg) => !isDuplicateMessage(msg, message))
      );
    },
    [setMessages, isDuplicateMessage]
  );

  const sendMessage = useCallback(
    (to: number, text: string) => {
      if (ws.current?.readyState !== WebSocket.OPEN || !user || !text.trim()) {
        return;
      }

      const localMessage = createLocalMessage(to, text);
      const wsMessage = {
        Type: "chat",
        From: user.id,
        To: to,
        Text: text.trim(),
        Timestamp: new Date().toISOString(),
      };

      addMessageToState(localMessage);

      try {
        ws.current.send(JSON.stringify(wsMessage));
        sendNotification(to, "MESSAGE");
      } catch (error) {
        console.error("Failed to send message:", error);

        removeMessageFromState(localMessage);
      }
    },
    [
      user,
      ws,
      addMessageToState,
      removeMessageFromState,
      createLocalMessage,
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
