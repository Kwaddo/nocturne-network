import { useEffect, useRef, useState, UIEvent, FC } from "react";
import { WSMessage } from "@/types/entities/websocket.entity";
import { useWebSocket } from "@/contexts/WebSocketContext";

interface GroupChatProps {
  groupId: number;
  currentUserId?: number;
}

const GroupMessageItem: FC<{ message: WSMessage }> = ({ message }) => {
  const avatar = "http://localhost:8080" + message.avatar;
  return (
    <div className="flex items-center gap-2 mb-2">
      <img
        src={avatar}
        alt={message.username}
        className="w-8 h-8 rounded-full border"
      />
      <div>
        <div className="text-xs text-gray-500">{message.username}</div>
        <div className="bg-gray-100 px-3 py-2 rounded-lg text-gray-900">
          {message.text}
        </div>
        <div className="text-[10px] text-gray-400">
          {message.timestamp instanceof Date
            ? message.timestamp.toLocaleTimeString()
            : new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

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

  const chatHistory = getGroupChatHistory(groupId);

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
    <div className="fixed bottom-20 left-5 z-50 w-[350px] rounded shadow-lg flex flex-col">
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
          <GroupMessageItem key={idx} message={msg} />
        ))}
        {chatHistory.isLoading && (
          <div className="text-center text-blue-400 py-2">Loading...</div>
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
