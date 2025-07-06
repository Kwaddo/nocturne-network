import { FC, ReactNode } from "react";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { useWebSocketConnection } from "@/hooks/useWebSocketConnection";
import { useWebSocketMessaging } from "@/hooks/useWebSocketMessaging";
import { useWebSocketNotifications } from "@/hooks/useWebSocketNotifications";
import { useWebSocketChat } from "@/hooks/useWebSocketChat";

const WebSocketProvider: FC<{ children: ReactNode }> = ({ children }) => {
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

  const { isUserTyping, getMessagesForUser } = useWebSocketChat(ws);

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
