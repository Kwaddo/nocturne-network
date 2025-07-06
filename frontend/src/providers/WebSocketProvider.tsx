import { FC, ReactNode } from "react";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { useWebSocketConnection } from "@/hooks/useWebSocketConnection";
import { useWebSocketMessaging } from "@/hooks/useWebSocketMessaging";
import { useWebSocketNotifications } from "@/hooks/useWebSocketNotifications";
import { useWebSocketChat } from "@/hooks/useWebSocketChat";

interface WebSocketProviderProps {
  children: ReactNode;
}

const WebSocketProvider: FC<WebSocketProviderProps> = ({ children }) => {
  const {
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
    reconnect,
  } = useWebSocketConnection();

  const {
    sendNotification,
    removeNotification,
    clearNotifications,
    markNotificationAsSeen,
  } = useWebSocketNotifications(
    ws,
    setNotifications,
    setUnreadNotificationCount
  );

  const { sendMessage, sendTyping } = useWebSocketMessaging(
    ws,
    setMessages,
    sendNotification
  );

  const { isUserTyping, getMessagesForUser } = useWebSocketChat(messages);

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
    isTyping: (userId: number) => isUserTyping(userId, typingUsers),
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
