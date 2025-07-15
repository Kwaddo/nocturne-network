import { UserListEntry } from "../entities/websocket.entity";

export interface ChatMessageDto {
  Type: string;
  from: number;
  to: number;
  text: string;
  timestamp: string;
}

export interface UserListUpdateDto {
  type: "user_list_update";
  users: UserListEntry[];
}

export interface TypingDto {
  type: "typing";
  from: number;
  to: number;
  isTyping: boolean;
}

export interface NotificationDto {
  id: number;
  user_id: number;
  notification_type: string;
  from_username: string;
  from_user_id: number;
  message_id?: number;
  post_id?: number;
  comment_id?: number;
  group_id?: number;
  created_at: string;
  seen: boolean;
}
