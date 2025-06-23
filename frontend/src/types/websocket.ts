export interface WSMessage {
  type: "chat" | "typing";
  from: number;
  to: number;
  text: string;
  timestamp: Date;
}

export interface UserListEntry {
  user_id: number;
  username: string;
  online: boolean;
  lastMessageTime?: Date;
}

export interface WSUserListUpdate {
  type: "user_list_update";
  users: UserListEntry[];
}

export type WSIncomingMessage = WSMessage | WSUserListUpdate;
