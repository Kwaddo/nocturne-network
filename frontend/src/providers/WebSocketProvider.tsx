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
    userChatHistories,
    setMessages,
    setNotifications,
    setUnreadNotificationCount,
    setUserChatHistories,
    reconnect,
  } = useWebSocketConnection();

  const {
    sendNotification,
    removeNotification,
    clearNotifications,
    markNotificationAsSeen,
    markAllNotificationsAsSeen,
  } = useWebSocketNotifications(
    ws,
    setNotifications,
    setUnreadNotificationCount
  );

  const { sendMessage, sendTyping } = useWebSocketMessaging(
    ws,
    setMessages,
    setUserChatHistories,
    sendNotification
  );

  const {
    isUserTyping,
    getMessagesForUser,
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
  } = useWebSocketChat(userChatHistories, setUserChatHistories);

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
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
    clearNotifications,
    reconnect,
    markNotificationAsSeen,
    markAllNotificationsAsSeen,
    removeNotification,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export default WebSocketProvider;
