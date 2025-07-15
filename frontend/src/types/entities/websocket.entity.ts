export interface WebSocketMessageEntity {
  Type: string;
  From: number;
  To: number;
  Text: string;
  Timestamp: string;
  IsTyping?: boolean;
}

export interface UserListUpdateEntity {
  type: "user_list_update";
  users: UserListEntry[];
}

export interface UserListEntry {
  user_id: number;
  username: string;
  avatar: string;
  online: boolean;
  lastMessageTime?: Date;
}

export interface WSMessage {
  type: "chat" | "typing";
  from: number;
  to: number;
  text: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface UserChatHistory {
  messages: WSMessage[];
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  isLoading: boolean;
  hasInitialLoad: boolean;
  lastLoadAttempt?: number;
}

export interface WSUserListUpdate {
  type: "user_list_update";
  users: UserListEntry[];
}

export type WSIncomingMessage = WSMessage | WSUserListUpdate;
