import { useRef, useEffect, useCallback, ChangeEvent, UIEvent } from "react";
import { UserListEntry, WSMessage } from "@/types/entities/websocket.entity";
import MessageList from "./messageList";
import MessageInput from "./input";
import TypingIndicator from "./typing";

interface ChatViewProps {
  selectedUser: UserListEntry;
  selectedUserIsTyping: boolean;
  chatHistory: {
    messages: WSMessage[];
    hasMore: boolean;
    isLoading: boolean;
  } | null;
  messageText: string;
  isConnected: boolean;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSendMessage: () => void;
  onLoadMoreMessages: (userId: number) => void;
  currentUserId?: number;
}

const ChatView = ({
  selectedUser,
  selectedUserIsTyping,
  chatHistory,
  messageText,
  isConnected,
  onInputChange,
  onSendMessage,
  onLoadMoreMessages,
  currentUserId,
}: ChatViewProps) => {
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevMessagesLengthRef = useRef<number>(0);
  const isLoadingMoreRef = useRef<boolean>(false);

  const scrollToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  const handleScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const container = e.currentTarget;

      if (
        container.scrollTop <= 10 &&
        chatHistory?.hasMore &&
        !chatHistory.isLoading &&
        !isLoadingMoreRef.current
      ) {
        isLoadingMoreRef.current = true;
        prevScrollHeightRef.current = container.scrollHeight;
        onLoadMoreMessages(selectedUser.user_id);
      }
    },
    [
      chatHistory?.hasMore,
      chatHistory?.isLoading,
      selectedUser.user_id,
      onLoadMoreMessages,
    ]
  );

  useEffect(() => {
    const container = messagesContainerRef.current;
    const currentMessagesLength = chatHistory?.messages?.length || 0;

    if (!container) return;

    if (isLoadingMoreRef.current && prevScrollHeightRef.current > 0) {
      const newScrollTop = container.scrollHeight - prevScrollHeightRef.current;
      container.scrollTop = newScrollTop;
      prevScrollHeightRef.current = 0;
      isLoadingMoreRef.current = false;
    } else if (
      currentMessagesLength > prevMessagesLengthRef.current ||
      prevMessagesLengthRef.current === 0
    ) {
      scrollToBottom();
    }

    prevMessagesLengthRef.current = currentMessagesLength;
  }, [chatHistory?.messages, scrollToBottom]);

  useEffect(() => {
    prevScrollHeightRef.current = 0;
    prevMessagesLengthRef.current = 0;
    isLoadingMoreRef.current = false;
  }, [selectedUser.user_id]);

  return (
    <div className="h-full flex flex-col">
      <MessageList
        ref={messagesContainerRef}
        selectedUserIsTyping={selectedUserIsTyping}
        messages={chatHistory?.messages || []}
        currentUserId={currentUserId}
        isLoading={chatHistory?.isLoading || false}
        hasMore={chatHistory?.hasMore || false}
        onScroll={handleScroll}
      />
      <MessageInput
        messageText={messageText}
        isConnected={isConnected}
        onInputChange={onInputChange}
        onSendMessage={onSendMessage}
      />
    </div>
  );
};

export default ChatView;
