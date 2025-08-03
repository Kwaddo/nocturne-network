import { createContext, Dispatch, useContext, SetStateAction } from "react";
import { NotificationObject } from "@/types/entities/notification.entity";
import {
  WSMessage,
  UserListEntry,
  UserChatHistory,
} from "@/types/entities/websocket.entity";

export interface WebSocketContextType {
  isConnected: boolean;
  messages: WSMessage[];
  users: UserListEntry[];
  typingUsers: Set<number>;
  notifications: NotificationObject[];
  setNotifications: Dispatch<SetStateAction<NotificationObject[]>>;
  setUnreadNotificationCount: Dispatch<SetStateAction<number>>;
  unreadNotificationCount: number;
  unreadMessageCount: number;
  activeChatUserId: number | null;
  activeGroupChatId: number | null;
  sendMessage: (to: number, text: string, isGroup: boolean) => void;
  sendNotification: (
    notificationType: string,
    to?: number,
    messageId?: number,
    postId?: number,
    commentId?: number,
    groupId?: number
  ) => void;
  sendTyping: (to: number, isTyping: boolean) => void;
  isTyping: (userId: number) => boolean;
  getMessagesForUser: (
    userId: number,
    page?: number
  ) => Promise<{
    messages: WSMessage[];
    pagination: {
      current_page: number;
      total_pages: number;
      total_messages: number;
      has_next: boolean;
    };
  }>;
  getUserChatHistory: (userId: number) => UserChatHistory;
  loadMessagesForUser: (
    userId: number,
    page?: number,
    loadMore?: boolean
  ) => Promise<void>;
  loadMoreMessages: (userId: number) => Promise<void>;
  getGroupChatHistory: (groupId: number) => UserChatHistory;
  loadGroupMessagesForChat: (
    groupId: number,
    page?: number,
    loadMore?: boolean
  ) => Promise<void>;
  loadMoreGroupMessages: (groupId: number) => Promise<void>;
  markMessagesAsRead: (userId?: number, groupId?: number) => void;
  setActiveChatUserId: (userId: number | null) => void;
  setActiveGroupChatId: (groupId: number | null) => void;
  markNotificationAsSeen: (notificationId: number) => void;
  markAllNotificationsAsSeen: () => void;
  reconnect: () => void;
}

export const WebSocketContext = createContext<WebSocketContextType | null>(
  null
);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
};
