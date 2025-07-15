import { useRef, forwardRef, UIEvent } from "react";
import { WSMessage } from "@/types/entities/websocket.entity";
import MessageItem from "./item";
import LoadingIndicator from "./loading";

interface MessageListProps {
  messages: WSMessage[];
  currentUserId?: number;
  isLoading: boolean;
  hasMore: boolean;
  onScroll: (e: UIEvent<HTMLDivElement>) => void;
}

const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  ({ messages, currentUserId, isLoading, hasMore, onScroll }, ref) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={ref} className="flex-1 p-4 overflow-y-auto" onScroll={onScroll}>
        {isLoading && <LoadingIndicator />}

        {hasMore && !isLoading && (
          <div className="text-center py-2">
            <span className="text-blue-400 text-sm">
              Scroll up to load older messages
            </span>
          </div>
        )}

        {!messages.length && !isLoading ? (
          <div className="text-gray-400 text-center mt-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg, index) => (
            <MessageItem
              key={`${msg.from}-${msg.to}-${msg.timestamp.getTime()}-${index}`}
              message={msg}
              isOwnMessage={msg.from === currentUserId}
            />
          ))
        )}

        <div ref={messagesEndRef} />
      </div>
    );
  }
);

MessageList.displayName = "MessageList";

export default MessageList;
