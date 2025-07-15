import {
  useRef,
  useEffect,
  useCallback,
  useState,
  UIEvent,
  ChangeEvent,
  FC,
} from "react";
import { useWebSocket } from "@/contexts/WebSocketContext";
import MessageInput from "../home/chat/input";

interface GroupChatProps {
  groupId: number;
  currentUserId?: number;
}

const GroupChat: FC<GroupChatProps> = ({ groupId }) => {
  const {
    isConnected,
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
    sendMessage,
  } = useWebSocket();

  const [messageText, setMessageText] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevMessagesLengthRef = useRef<number>(0);
  const isLoadingMoreRef = useRef<boolean>(false);

  const chatHistory = getGroupChatHistory(groupId);

  const scrollToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  useEffect(() => {
    loadGroupMessagesForChat(groupId, 1, false);
  }, [groupId, loadGroupMessagesForChat]);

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
  }, [groupId]);

  const handleScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const container = e.currentTarget;
      if (
        container.scrollTop <= 10 &&
        chatHistory.hasMore &&
        !chatHistory.isLoading &&
        chatHistory.messages.length > 0 &&
        !isLoadingMoreRef.current
      ) {
        isLoadingMoreRef.current = true;
        prevScrollHeightRef.current = container.scrollHeight;
        loadMoreGroupMessages(groupId);
      }
    },
    [
      chatHistory.hasMore,
      chatHistory.isLoading,
      chatHistory.messages.length,
      groupId,
      loadMoreGroupMessages,
    ]
  );

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      sendMessage(groupId, messageText, true);
      setMessageText("");
    }
  };

  return (
    <div className="fixed left-4 bottom-20 w-96 h-1/2 bg-[#000F1A] rounded-2xl shadow-xl border border-gray-600 z-40 flex flex-col">
      <div className="px-4 py-3 flex items-center justify-center">
        <span className="text-lg font-bold text-white">Group Chat</span>
      </div>
      <div
        className="flex-1 overflow-y-auto p-3"
        ref={messagesContainerRef}
        onScroll={handleScroll}
        style={{ maxHeight: "400px" }}
      >
        {chatHistory.messages.length === 0 && !chatHistory.isLoading && (
          <div className="text-gray-400 text-center mt-8">
            No messages yet. Start the conversation!
          </div>
        )}
        {chatHistory.messages.map((msg, idx) => (
          <div key={msg.id ?? idx} className="flex items-start gap-2 mb-2">
            {msg.avatar ? (
              <img
                src={
                  msg.avatar
                    ? "http://localhost:8080" + msg.avatar
                    : "/default-avatar.png"
                }
                alt={msg.username}
                className="w-8 h-8 rounded-full border object-cover"
              />
            ) : (
              <span className="text-white font-semibold w-8 h-8 rounded-full border object-cover flex items-center justify-center bg-gradient-to-b from-[#003852] to-[#000F1A]">
                {msg.username ? msg.username.charAt(0).toUpperCase() : ""}
              </span>
            )}
            <div>
              <div className="text-xs text-gray-300 font-semibold">
                {msg.username}
              </div>
              <div className="bg-gray-100 px-3 py-2 rounded-lg text-gray-900 break-words max-w-xs">
                {msg.text}
              </div>
              <div className="text-[10px] text-gray-400">
                {msg.timestamp instanceof Date
                  ? msg.timestamp.toLocaleTimeString()
                  : new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {chatHistory.isLoading && (
          <div className="text-center text-blue-400 py-2">Loading...</div>
        )}
      </div>
      <MessageInput
        messageText={messageText}
        isConnected={isConnected}
        onInputChange={handleInputChange}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
};

export default GroupChat;
