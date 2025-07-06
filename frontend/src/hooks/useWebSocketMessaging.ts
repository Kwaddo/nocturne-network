import { useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage } from "@/types/websocket";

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
          sendNotification(to, "MESSAGE");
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
    [user, sendNotification, ws, setMessages]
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
    [user, ws]
  );

  return {
    sendMessage,
    sendTyping,
  };
};
