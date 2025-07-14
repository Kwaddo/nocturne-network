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
  online: boolean;
  lastMessageTime?: Date;
}

export interface WSMessage {
  type: "chat" | "typing" | "group_chat";
  from: number;
  to: number;
  text: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface GroupMessage {
  id: number;
  to: number;
  sender_id: number;
  username: string;
  content: string;
  created_at: Date;
  media_url?: string;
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
