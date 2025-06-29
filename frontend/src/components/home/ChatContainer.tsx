import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
    isTyping,
    getMessagesForUser,
  } = useWebSocket();

  const [selectedUser, setSelectedUser] = useState<UserListEntry | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<WSMessage[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<{
    current_page: number;
    total_pages: number;
    total_messages: number;
    has_next: boolean;
  } | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isSelectedUserTyping = selectedUser
    ? isTyping(selectedUser.user_id)
    : false;

  useEffect(() => {
    if (selectedUser) {
      setIsLoadingMessages(true);
      setCurrentPage(1);
      setChatMessages([]);

      getMessagesForUser(selectedUser.user_id, 1)
        .then((result) => {
          setChatMessages(result.messages.reverse());
          setPagination(result.pagination);
          setIsLoadingMessages(false);

          setTimeout(() => {
            if (messagesEndRef.current) {
              messagesEndRef.current.scrollIntoView({ behavior: "auto" });
            }
          }, 10);
        })
        .catch((error) => {
          console.error("Failed to load messages:", error);
          setIsLoadingMessages(false);
        });
    } else {
      setChatMessages([]);
      setPagination(null);
      setCurrentPage(1);
    }
  }, [selectedUser, getMessagesForUser]);

  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);

  useEffect(() => {
    if (shouldAutoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      setShouldAutoScroll(false);
    }
  }, [chatMessages.length, shouldAutoScroll]);

  const handleScroll = async () => {
    if (!messagesContainerRef.current || !selectedUser || isLoadingMessages) {
      return;
    }

    const container = messagesContainerRef.current;

    if (container.scrollTop === 0 && pagination?.has_next) {
      setIsLoadingMessages(true);
      const nextPage = currentPage + 1;
      const previousScrollHeight = container.scrollHeight;

      try {
        const result = await getMessagesForUser(selectedUser.user_id, nextPage);

        if (result.messages.length > 0) {
          setChatMessages((prev) => [...result.messages.reverse(), ...prev]);
          setPagination(result.pagination);
          setCurrentPage(nextPage);

          requestAnimationFrame(() => {
            if (container) {
              const newScrollHeight = container.scrollHeight;
              container.scrollTop = newScrollHeight - previousScrollHeight;
            }
          });
        }
      } catch (error) {
        console.error("Failed to load more messages:", error);
      } finally {
        setIsLoadingMessages(false);
      }
    }
  };

  const handleUserSelect = (selectedUser: UserListEntry) => {
    setSelectedUser(selectedUser);
    setMessageText("");
    setIsUserTyping(false);
  };

  const handleBackToList = () => {
    setSelectedUser(null);
    setMessageText("");
    setIsUserTyping(false);
    setCurrentPage(1);
  };

  const handleSendMessage = () => {
    if (!selectedUser || !messageText.trim()) return;

    sendMessage(selectedUser.user_id, messageText.trim());

    const newMessage: WSMessage = {
      type: "chat",
      from: user!.id,
      to: selectedUser.user_id,
      text: messageText.trim(),
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, newMessage]);
    setMessageText("");
    setIsUserTyping(false);
    setShouldAutoScroll(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    sendTyping(selectedUser.user_id, false);
  };

  const handleTyping = (value: string) => {
    setMessageText(value);

    if (!selectedUser) return;

    if (value.trim() && !isUserTyping) {
      setIsUserTyping(true);
      sendTyping(selectedUser.user_id, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsUserTyping(false);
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

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container && chatMessages.length > 0) {
      const isNearBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight <
        100;

      if (isNearBottom) {
        setTimeout(() => {
          if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
          }
        }, 50);
      }
    }
  }, [chatMessages]);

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
                  {isSelectedUserTyping && (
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
                        const isUserTypingToMe = isTyping(chatUser.user_id);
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
                <div
                  ref={messagesContainerRef}
                  className="flex-1 p-4 overflow-y-auto"
                  onScroll={handleScroll}
                >
                  {/* Load More Indicator */}
                  {pagination?.has_next && (
                    <div className="text-center mb-4">
                      {isLoadingMessages ? (
                        <div className="flex justify-center items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                          <div className="text-gray-400 text-sm">
                            Loading older messages...
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-400 text-xs">
                          Scroll to top to load more messages
                          <br />
                          Showing {chatMessages.length} of{" "}
                          {pagination.total_messages} messages
                        </div>
                      )}
                    </div>
                  )}

                  {chatMessages.length === 0 &&
                  !isSelectedUserTyping &&
                  !isLoadingMessages ? (
                    <div className="text-gray-400 text-center mt-8">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <>
                      {/* FIXED: Only show the current page messages (max 10) */}
                      {chatMessages.map((msg, index) => (
                        <div
                          key={`${msg.from}-${msg.to}-${msg.text}-${index}`}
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
                              {formatTime(new Date(msg.timestamp))}
                            </div>
                          </div>
                        </div>
                      ))}

                      <AnimatePresence>
                        {isSelectedUserTyping && (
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
