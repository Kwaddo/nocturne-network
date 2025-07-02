import { createContext, useContext } from "react";
import { WSMessage, UserListEntry, UserChatHistory } from "@/types/websocket";

export interface WebSocketContextType {
  isConnected: boolean;
  messages: WSMessage[];
  users: UserListEntry[];
  typingUsers: Set<number>;
  sendMessage: (to: number, text: string) => void;
  sendTyping: (to: number, isTyping: boolean) => void;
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
  isTyping: (userId: number) => boolean;
  reconnect: () => void;
}

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
};

export const WebSocketContext = createContext<WebSocketContextType | null>(
  null
);
