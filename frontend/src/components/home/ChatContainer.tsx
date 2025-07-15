import { useState, useRef, useEffect, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import type { UserListEntry } from "@/types/entities/websocket.entity";
import ChatHeader from "./chat/header";
import UserList from "./chat/userList";
import ChatView from "./chat/view";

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
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
  } = useWebSocket();

  const [selectedUser, setSelectedUser] = useState<UserListEntry | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isUserTyping, setIsUserTyping] = useState(false);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(false);

  const chatHistory = selectedUser
    ? getUserChatHistory(selectedUser.user_id)
    : null;

  useEffect(() => {
    if (selectedUser) {
      isInitialLoadRef.current = true;
      if (!chatHistory || chatHistory.messages.length === 0) {
        loadMessagesForUser(selectedUser.user_id, 1, false);
      }
    }
  }, [selectedUser?.user_id, loadMessagesForUser, chatHistory, selectedUser]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMessageText(value);

    if (!selectedUser || !isConnected) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (value.trim()) {
      if (!isUserTyping) {
        setIsUserTyping(true);
        sendTyping(selectedUser.user_id, true);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsUserTyping(false);
        sendTyping(selectedUser.user_id, false);
        typingTimeoutRef.current = null;
      }, 2000);
    } else {
      if (isUserTyping) {
        setIsUserTyping(false);
        sendTyping(selectedUser.user_id, false);
      }
    }
  };

  const handleSendMessage = () => {
    if (!selectedUser || !messageText.trim() || !isConnected) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (isUserTyping) {
      setIsUserTyping(false);
      sendTyping(selectedUser.user_id, false);
    }

    sendMessage(selectedUser.user_id, messageText.trim());
    setMessageText("");
  };

  const handleBackClick = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (isUserTyping && selectedUser) {
      setIsUserTyping(false);
      sendTyping(selectedUser.user_id, false);
    }
    setSelectedUser(null);
    setMessageText("");
  };

  const selectedUserIsTyping = selectedUser
    ? isTyping(selectedUser.user_id)
    : false;

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [selectedUser?.user_id]);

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
          <ChatHeader
            selectedUser={selectedUser}
            selectedUserIsTyping={selectedUserIsTyping}
            onBackClick={handleBackClick}
            onClose={onClose}
          />

          <div className="flex-1 overflow-hidden">
            {!selectedUser ? (
              <UserList
                users={users}
                currentUserId={user?.id}
                onUserSelect={setSelectedUser}
              />
            ) : (
              <ChatView
                selectedUser={selectedUser}
                chatHistory={chatHistory}
                messageText={messageText}
                isConnected={isConnected}
                onInputChange={handleInputChange}
                onSendMessage={handleSendMessage}
                onLoadMoreMessages={loadMoreMessages}
                currentUserId={user?.id}
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatContainer;
