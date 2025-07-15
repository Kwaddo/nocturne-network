export interface MessageEntity {
  id?: number;
  from: number;
  to: number;
  text: string;
  timestamp: Date;
  type: "chat";
}

export interface UserEntity {
  id: number;
  username: string;
  avatar?: string;
  online: boolean;
  lastMessageTime?: Date;
}

export interface TypingEntity {
  from: number;
  to: number;
  isTyping: boolean;
}
