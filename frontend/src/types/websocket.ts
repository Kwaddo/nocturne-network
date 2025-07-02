export interface WSMessage {
  type: "chat" | "typing";
  from: number;
  to: number;
  text: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface UserListEntry {
  user_id: number;
  username: string;
  online: boolean;
  lastMessageTime?: Date;
}

export interface UserChatHistory {
  messages: WSMessage[];
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  isLoading: boolean;
}

export interface WSUserListUpdate {
  type: "user_list_update";
  users: UserListEntry[];
}

export type WSIncomingMessage = WSMessage | WSUserListUpdate;
