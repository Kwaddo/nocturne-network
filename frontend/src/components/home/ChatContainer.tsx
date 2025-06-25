import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
// import { formatTimestamp } from "@/lib/date";
import { useAuth } from "@/contexts/AuthContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { UserListEntry, WSMessage } from "@/types/websocket";

interface ChatContainerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatContainer = ({ isOpen, onClose }: ChatContainerProps) => {
  const { user } = useAuth();
  const {
    isConnected,
    users,
    sendMessage,
    sendTyping,
    typingUsers,
    getMessagesForUser,
  } = useWebSocket();

  const [selectedUser, setSelectedUser] = useState<UserListEntry | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<WSMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isUserTyping = selectedUser
    ? typingUsers.has(selectedUser.user_id)
    : false;

  useEffect(() => {
    if (selectedUser) {
      getMessagesForUser(selectedUser.user_id).then(setChatMessages);
    } else {
      setChatMessages([]);
    }
  }, [selectedUser, getMessagesForUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length, isUserTyping]);

  const handleUserSelect = (selectedUser: UserListEntry) => {
    setSelectedUser(selectedUser);
    setMessageText("");
    setIsTyping(false);
  };

  const handleBackToList = () => {
    setSelectedUser(null);
    setMessageText("");
    setIsTyping(false);
  };

  const handleSendMessage = () => {
    if (!selectedUser || !messageText.trim()) return;

    sendMessage(selectedUser.user_id, messageText.trim());
    setMessageText("");
    setIsTyping(false);

    // Send typing stopped
    sendTyping(selectedUser.user_id, false);
  };

  const handleTyping = (value: string) => {
    setMessageText(value);

    if (!selectedUser) return;

    // Send typing indicator when user starts typing
    if (value.trim() && !isTyping) {
      setIsTyping(true);
      sendTyping(selectedUser.user_id, true);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (selectedUser) {
        sendTyping(selectedUser.user_id, false);
      }
    }, 1000);
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ duration: 0.3 }}
          className="fixed right-4 bottom-20 w-80 h-96 bg-[#2F2F2F] rounded-lg shadow-xl border border-gray-600 z-40 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-600">
            <div className="flex items-center space-x-2">
              <h3 className="text-white font-semibold">
                {selectedUser ? selectedUser.username : "Chat"}
              </h3>
              {selectedUser && (
                <>
                  <div
                    className={`w-2 h-2 rounded-full ${
                      selectedUser.online ? "bg-green-500" : "bg-gray-500"
                    }`}
                  />
                  {/* Show typing indicator in header */}
                  {isUserTyping && (
                    <div className="flex items-center space-x-1">
                      <div className="flex space-x-1">
                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" />
                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-100" />
                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-200" />
                      </div>
                      <span className="text-xs text-blue-400">typing...</span>
                    </div>
                  )}
                </>
              )}
              {!isConnected && (
                <span className="text-red-400 text-xs">Disconnected</span>
              )}
            </div>
            <div className="flex space-x-2">
              {selectedUser && (
                <button
                  onClick={handleBackToList}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ←
                </button>
              )}
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {!selectedUser ? (
              // Users List
              <div className="h-full overflow-y-auto">
                {users.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400">
                      {isConnected ? "No users available" : "Connecting..."}
                    </div>
                  </div>
                ) : (
                  <div className="p-2">
                    {users
                      .filter((u) => u.user_id !== user?.id)
                      .map((chatUser) => {
                        const isUserTypingToMe = typingUsers.has(
                          chatUser.user_id
                        );
                        return (
                          <button
                            key={chatUser.user_id}
                            onClick={() => handleUserSelect(chatUser)}
                            className={`w-full p-3 text-left hover:bg-gray-700 rounded-lg transition-colors duration-200 mb-1 ${
                              isUserTypingToMe
                                ? "bg-gray-700 ring-1 ring-blue-500"
                                : ""
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="relative">
                                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                                  <span className="text-white font-semibold">
                                    {chatUser.username.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div
                                  className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#2F2F2F] ${
                                    chatUser.online
                                      ? "bg-green-500"
                                      : "bg-gray-500"
                                  }`}
                                />
                                {/* Typing indicator on avatar */}
                                {isUserTypingToMe && (
                                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-white font-medium truncate">
                                  {chatUser.username}
                                </div>
                                <div className="text-gray-400 text-sm flex items-center">
                                  {isUserTypingToMe ? (
                                    <div className="flex items-center space-x-1">
                                      <div className="flex space-x-1">
                                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" />
                                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-100" />
                                        <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-200" />
                                      </div>
                                      <span className="text-blue-400">
                                        typing...
                                      </span>
                                    </div>
                                  ) : (
                                    <>
                                      {chatUser.online ? "Online" : "Offline"}
                                      {chatUser.lastMessageTime && (
                                        <span className="ml-1">
                                          •{" "}
                                          {formatTime(
                                            new Date(chatUser.lastMessageTime)
                                          )}
                                        </span>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col">
                <div className="flex-1 p-4 overflow-y-auto">
                  {chatMessages.length === 0 && !isUserTyping ? (
                    <div className="text-gray-400 text-center mt-8">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <>
                      {chatMessages.map((msg, index) => (
                        <div
                          key={`${msg.from}-${msg.to}-${index}-${msg.timestamp}`}
                          className={`mb-3 ${
                            msg.from === user?.id ? "text-right" : "text-left"
                          }`}
                        >
                          <div
                            className={`inline-block p-3 rounded-lg max-w-xs break-words ${
                              msg.from === user?.id
                                ? "bg-blue-600 text-white rounded-br-sm"
                                : "bg-gray-700 text-white rounded-bl-sm"
                            }`}
                          >
                            <div>{msg.text}</div>
                            <div
                              className={`text-xs mt-1 ${
                                msg.from === user?.id
                                  ? "text-blue-200"
                                  : "text-gray-400"
                              }`}
                            >
                              {formatTime(msg.timestamp)}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Typing indicator in chat */}
                      <AnimatePresence>
                        {isUserTyping && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="text-left mb-3"
                          >
                            <div className="inline-flex items-center p-3 bg-gray-700 text-white rounded-lg rounded-bl-sm">
                              <div className="flex space-x-1 mr-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                              </div>
                              <span className="text-sm text-gray-300">
                                {selectedUser.username} is typing...
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>

                {/* Message input */}
                <div className="p-3 border-t border-gray-600">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => handleTyping(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Type a message..."
                      className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={!isConnected}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!messageText.trim() || !isConnected}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatContainer;
