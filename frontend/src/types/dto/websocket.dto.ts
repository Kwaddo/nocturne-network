import { UserListEntry } from "../entities/websocket.entity";

export interface ChatMessageDto {
  type: string;
  from: number;
  to: number;
  group_id?: number;
  text: string;
  timestamp: string;
  avatar?: string;
}

export interface GroupChatMessageDto extends ChatMessageDto {
  username: string;
  id: number;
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
  accepted: boolean | null;
}
