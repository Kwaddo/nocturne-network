import { useState, useRef, useEffect, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import type { UserListEntry } from "@/types/entities/websocket.entity";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import ChatHeader from "./chat/header";
import UserList from "./chat/userList";
import ChatView from "./chat/view";

interface ChatContainerProps {
  isOpen: boolean;
  onClose: () => void;
  startChatUserId?: number | null;
  newUsername?: string | null;
  newAvatar?: string | null;
}

const ChatContainer = ({
  isOpen,
  onClose,
  startChatUserId,
  newUsername,
  newAvatar,
}: ChatContainerProps) => {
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
    markMessagesAsRead,
    setActiveChatUserId,
    unreadMessageCount,
  } = useWebSocket();

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserListEntry | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isUserTyping, setIsUserTyping] = useState(false);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedUserId) {
      const foundUser = users.find((u) => u.user_id === selectedUserId) ?? null;
      setSelectedUser(foundUser);
      if (!foundUser && selectedUserId !== user?.id) {
        setSelectedUser({
          user_id: selectedUserId,
          username: newUsername || "",
          avatar: newAvatar || "",
          online: false,
        });
      }
    } else {
      setSelectedUser(null);
    }
  }, [selectedUserId, users, user?.id, newUsername, newAvatar]);

  // Set active chat user and mark messages as read when selecting a user
  useEffect(() => {
    setActiveChatUserId(selectedUserId);
    if (selectedUserId) {
      markMessagesAsRead(selectedUserId);
    }
  }, [selectedUserId, setActiveChatUserId, markMessagesAsRead]);

  // Clear active chat when closing
  useEffect(() => {
    if (!isOpen) {
      setActiveChatUserId(null);
    }
  }, [isOpen, setActiveChatUserId]);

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

    setActiveChatUserId(null);
    setSelectedUserId(null);
    setMessageText("");
  };

  const selectedUserIsTyping = selectedUserId
    ? isTyping(selectedUserId)
    : false;

  // Handle user selection and mark messages as read
  const handleUserSelect = (user: UserListEntry) => {
    setSelectedUserId(user.user_id);
    // Mark messages as read when user is selected
    markMessagesAsRead(user.user_id);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [selectedUserId]);

  useEffect(() => {
    if (isOpen && startChatUserId !== undefined && startChatUserId !== null) {
      setSelectedUserId(startChatUserId);
      // Mark messages as read when opening specific chat
      markMessagesAsRead(startChatUserId);
    }
    if (!isOpen) {
      setSelectedUserId(null);
      setSelectedUser(null);
      setMessageText("");
      setActiveChatUserId(null);
    }
  }, [isOpen, startChatUserId, setActiveChatUserId, markMessagesAsRead]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (chatRef.current && !chatRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <AnimatePresence>
      {isOpen &&
        (isMobile ? (
          <Drawer
            open={isOpen}
            onOpenChange={(open: boolean) => {
              if (!open) {
                onClose();
              }
            }}
          >
            <DrawerContent className="h-[60vh] max-h-[90vh]">
              <div className="absolute inset-1 flex flex-col">
                <div className="mx-auto mt-2 h-1 w-1/3 rounded-full bg-[var(--text)]" />
                <div className="flex flex-col flex-1 overflow-y-auto pt-2 text-center">
                  <ChatHeader
                    selectedUser={selectedUser}
                    selectedUserIsTyping={selectedUserIsTyping}
                    onBackClick={handleBackClick}
                    onClose={onClose}
                    unreadMessageCount={unreadMessageCount}
                  />
                  <div className="flex-1 overflow-hidden w-full h-full">
                    {!selectedUser ? (
                      <UserList
                        users={users}
                        currentUserId={user?.id}
                        onUserSelect={handleUserSelect}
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
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        ) : (
          <motion.div
            ref={chatRef}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ duration: 0.3 }}
            className="fixed right-4 bottom-20 w-80 h-96 z-40 border border-[var(--gray-700)] rounded-2xl shadow-xl flex flex-col"
          >
            <ChatHeader
              selectedUser={selectedUser}
              selectedUserIsTyping={selectedUserIsTyping}
              onBackClick={handleBackClick}
              onClose={onClose}
              unreadMessageCount={unreadMessageCount}
            />
            <div className="flex-1 overflow-hidden w-full h-full">
              {!selectedUser ? (
                <UserList
                  users={users}
                  currentUserId={user?.id}
                  onUserSelect={handleUserSelect}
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
        ))}
    </AnimatePresence>
  );
};

export default ChatContainer;
