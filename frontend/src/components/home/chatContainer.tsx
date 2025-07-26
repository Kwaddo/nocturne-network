import { useState, useRef, useEffect, ChangeEvent, useMemo } from "react";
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

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isUserTyping, setIsUserTyping] = useState(false);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(false);

  const selectedUser: UserListEntry | null = useMemo(() => {
    if (!selectedUserId) return null;
    return users.find((u) => u.user_id === selectedUserId) ?? null;
  }, [selectedUserId, users]);

  const chatHistory = selectedUserId
    ? getUserChatHistory(selectedUserId)
    : null;

  useEffect(() => {
    if (selectedUserId && (!chatHistory || chatHistory.messages.length === 0)) {
      isInitialLoadRef.current = true;
      loadMessagesForUser(selectedUserId, 1, false);
    }
  }, [selectedUserId, loadMessagesForUser, chatHistory]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMessageText(value);

    if (!selectedUserId || !isConnected) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (value.trim()) {
      if (!isUserTyping) {
        setIsUserTyping(true);
        sendTyping(selectedUserId, true);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsUserTyping(false);
        sendTyping(selectedUserId, false);
        typingTimeoutRef.current = null;
      }, 2000);
    } else {
      if (isUserTyping) {
        setIsUserTyping(false);
        sendTyping(selectedUserId, false);
      }
    }
  };

  const handleSendMessage = () => {
    if (!selectedUserId || !messageText.trim() || !isConnected || !selectedUser)
      return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isUserTyping) {
      setIsUserTyping(false);
      sendTyping(selectedUserId, false);
    }

    sendMessage(selectedUser.user_id, messageText.trim(), false);
    setMessageText("");
  };

  const handleBackClick = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isUserTyping && selectedUserId) {
      setIsUserTyping(false);
      sendTyping(selectedUserId, false);
    }

    setSelectedUserId(null);
    setMessageText("");
  };

  const selectedUserIsTyping = selectedUserId
    ? isTyping(selectedUserId)
    : false;

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [selectedUserId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ duration: 0.3 }}
          className="fixed right-4 bottom-20 w-80 h-96 bg-[#000F1A] rounded-2xl shadow-xl border border-gray-600 z-40 flex flex-col"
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
                onUserSelect={(u) => setSelectedUserId(u.user_id)}
              />
            ) : (
              <ChatView
                selectedUser={selectedUser}
                selectedUserIsTyping={selectedUserIsTyping}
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
