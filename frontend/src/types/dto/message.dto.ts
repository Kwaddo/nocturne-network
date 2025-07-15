import { MessageEntity } from "../entities/message.entity";

export interface SendMessageDto {
  to: number;
  text: string;
}

export interface GetMessagesDto {
  user_id: string;
  page: string;
}

export interface GetMessagesResponseDto {
  messages: MessageEntity[];
  success: boolean;
  pagination: {
    current_page: number;
    total_pages: number;
    total_messages: number;
    has_next: boolean;
  };
}

export interface MessagePaginationDto {
  current_page: number;
  total_pages: number;
  total_messages: number;
  has_next: boolean;
}
