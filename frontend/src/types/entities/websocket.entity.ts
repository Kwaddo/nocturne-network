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
