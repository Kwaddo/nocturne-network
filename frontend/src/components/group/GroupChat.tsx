import { useEffect, useRef, useState, UIEvent, FC } from "react";
import { useWebSocket } from "@/contexts/WebSocketContext";
import MessageList from "@/components/home/chat/messageList";

interface GroupChatProps {
  groupId: number;
  currentUserId?: number;
}

const GroupChat: FC<GroupChatProps> = ({ groupId, currentUserId }) => {
  const {
    isConnected,
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
    sendMessage,
  } = useWebSocket();

  const [messageText, setMessageText] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const chatHistory = getGroupChatHistory(groupId);
  console.log("GroupChat history:", chatHistory);

  useEffect(() => {
    loadGroupMessagesForChat(groupId, 1, false);
  }, [groupId, loadGroupMessagesForChat]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    if (
      container.scrollTop <= 10 &&
      chatHistory.hasMore &&
      !chatHistory.isLoading &&
      chatHistory.messages.length > 0
    ) {
      loadMoreGroupMessages(groupId);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      sendMessage(groupId, messageText, true);
      setMessageText("");
    }
  };

  return (
    <div className="fixed bottom-20 left-5">
      <div className="flex-1 overflow-y-auto">
        <MessageList
          ref={messagesContainerRef}
          messages={chatHistory.messages}
          currentUserId={currentUserId}
          isLoading={chatHistory.isLoading}
          hasMore={chatHistory.hasMore}
          onScroll={handleScroll}
        />
        {!chatHistory.isLoading && chatHistory.messages.length === 0 && (
          <div className="text-gray-400 text-center mt-8">
            No messages yet. Start the conversation!
          </div>
        )}
      </div>
      <div className="p-2 border-t flex items-center">
        <input
          type="text"
          className="flex-1 px-2 py-1 border rounded"
          value={messageText}
          onChange={handleInputChange}
          placeholder="Type a message..."
          disabled={!isConnected}
        />
        <button
          className="ml-2 px-4 py-1 bg-blue-500 text-white rounded"
          onClick={handleSendMessage}
          disabled={!isConnected || !messageText.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default GroupChat;
