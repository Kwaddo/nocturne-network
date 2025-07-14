import { WSMessage, GroupMessage } from "../entities/websocket.entity";

export interface GetMessagesRequest {
  messages: WSMessage[];
  success: boolean;
  pagination: {
    current_page: number;
    total_pages: number;
    total_messages: number;
    has_next: boolean;
  };
}

export interface GetGroupMessagesRequest {
  messages: GroupMessage[];
  success: boolean;
  pagination: {
    current_page: number;
    total_pages: number;
    total_messages: number;
    has_next: boolean;
  };
}
