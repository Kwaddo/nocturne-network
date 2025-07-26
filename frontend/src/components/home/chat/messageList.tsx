import { useRef, forwardRef, UIEvent, useEffect } from "react";
import { WSMessage } from "@/types/entities/websocket.entity";
import MessageItem from "./item";
import LoadingIndicator from "../../ui/loading";
import TypingIndicator from "./typing";
import { AnimatePresence, motion } from "framer-motion";

interface MessageListProps {
  selectedUserIsTyping: boolean;
  messages: WSMessage[];
  currentUserId?: number;
  isLoading: boolean;
  hasMore: boolean;
  onScroll: (e: UIEvent<HTMLDivElement>) => void;
}

const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  (
    {
      selectedUserIsTyping,
      messages,
      currentUserId,
      isLoading,
      hasMore,
      onScroll,
    },
    ref
  ) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, [messages.length, selectedUserIsTyping]);

    return (
      <div
        ref={ref}
        className="flex-1 p-4 overflow-y-auto scrollBar-Style2"
        onScroll={onScroll}
      >
        {isLoading && messages.length === 0 && <LoadingIndicator />}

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

        <AnimatePresence>
          {selectedUserIsTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
            >
              <TypingIndicator />
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>
    );
  }
);

MessageList.displayName = "MessageList";

export default MessageList;
