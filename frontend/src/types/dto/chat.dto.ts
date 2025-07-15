import { WSMessage } from "../entities/websocket.entity";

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
  messages: WSMessage[];
  success: boolean;
  pagination: {
    current_page: number;
    total_pages: number;
    total_messages: number;
    has_next: boolean;
  };
}
