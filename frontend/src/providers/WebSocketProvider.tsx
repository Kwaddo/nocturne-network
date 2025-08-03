import { FC, ReactNode, useMemo } from "react";
import {
  WebSocketContext,
  WebSocketContextType,
} from "@/contexts/WebSocketContext";
import { useWebSocketConnection } from "@/hooks/useWebSocketConnection";
import { useMessaging } from "@/hooks/useMessaging";
import { useNofifications } from "@/hooks/useNotifications";
import { useChat } from "@/hooks/useChat";
import { useGroupChat } from "@/hooks/useGroupChat";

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
    unreadMessageCount,
    userChatHistories,
    groupChatHistories,
    setMessages,
    setNotifications,
    setUnreadNotificationCount,
    setUserChatHistories,
    setGroupChatHistories,
    markMessagesAsRead,
    setActiveChatUserId,
    setActiveGroupChatId,
    activeChatUserId,
    activeGroupChatId,
    reconnect,
  } = useWebSocketConnection();

  const {
    sendNotification,
    markNotificationAsSeen,
    markAllNotificationsAsSeen,
  } = useNofifications(ws, setNotifications, setUnreadNotificationCount);

  const { sendMessage, sendTyping } = useMessaging(
    ws,
    setMessages,
    setUserChatHistories
  );

  const {
    isUserTyping,
    getMessagesForUser,
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
  } = useChat(userChatHistories, setUserChatHistories);

  const {
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
  } = useGroupChat(groupChatHistories, setGroupChatHistories);

  const value = useMemo<WebSocketContextType>(
    () => ({
      isConnected,
      messages,
      users,
      typingUsers,
      notifications,
      unreadNotificationCount,
      unreadMessageCount,
      activeChatUserId,
      activeGroupChatId,
      sendMessage,
      sendNotification,
      sendTyping,
      isTyping: (userId: number) => isUserTyping(userId, typingUsers),
      getMessagesForUser,
      getUserChatHistory,
      loadMessagesForUser,
      setNotifications,
      setUnreadNotificationCount,
      loadMoreMessages,
      getGroupChatHistory,
      loadGroupMessagesForChat,
      loadMoreGroupMessages,
      markMessagesAsRead,
      setActiveChatUserId,
      setActiveGroupChatId,
      reconnect,
      markNotificationAsSeen,
      markAllNotificationsAsSeen,
    }),
    [
      isConnected,
      messages,
      users,
      typingUsers,
      notifications,
      unreadNotificationCount,
      unreadMessageCount,
      activeChatUserId,
      activeGroupChatId,
      sendMessage,
      sendNotification,
      sendTyping,
      isUserTyping,
      getMessagesForUser,
      getUserChatHistory,
      loadMessagesForUser,
      setNotifications,
      setUnreadNotificationCount,
      loadMoreMessages,
      getGroupChatHistory,
      loadGroupMessagesForChat,
      loadMoreGroupMessages,
      markMessagesAsRead,
      setActiveChatUserId,
      setActiveGroupChatId,
      reconnect,
      markNotificationAsSeen,
      markAllNotificationsAsSeen,
    ]
  );

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export default WebSocketProvider;
