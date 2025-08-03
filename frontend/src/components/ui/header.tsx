import { RefObject, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useNotifications } from "@/contexts/NotificationContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { Bell, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { SearchedUser } from "@/types/entities/profile.entity";
import UserSearchBar from "@/components/ui/userSearchBar";

const Header = ({
  onProfileToggle,
  onChatToggle,
  handleChatToggle,
  onNotificationToggle,
  isProfileOpen,
  isChatOpen,
  isNotificationOpen,
  profileBtnRef,
  chatBtnRef,
  notificationBtnRef,
}: {
  onProfileToggle: () => void;
  onChatToggle: () => void;
  handleChatToggle?: (
    userId?: number,
    username?: string,
    avatar?: string
  ) => void;
  onNotificationToggle: () => void;
  isProfileOpen: boolean;
  isChatOpen: boolean;
  isNotificationOpen: boolean;
  profileBtnRef: RefObject<HTMLButtonElement | null>;
  chatBtnRef?: RefObject<HTMLButtonElement | null>;
  notificationBtnRef?: RefObject<HTMLButtonElement | null>;
}) => {
  const { user } = useAuth();
  const useravatar = user?.avatar
    ? `https://localhost:8080${user.avatar}`
    : null;
  const { unreadCount } = useNotifications();
  const { unreadMessageCount } = useWebSocket();
  const { searchUsers } = useProfile();

  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<SearchedUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <header className="sticky top-0 z-50 w-full h-18 flex flex-col bg-transparent">
      <div className="flex items-center justify-between px-6 py-2">
        <Link to={"/"} className="">
          <h1 className="text-3xl font-bold text-[var(--neon-color)]">
            Nocturne
          </h1>
        </Link>
        <div className="flex items-center z-20 gap-2">
          <UserSearchBar
            showSearch={showSearch}
            setShowSearch={setShowSearch}
            onChatToggle={handleChatToggle}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
            searchResults={searchResults}
            setSearchResults={setSearchResults}
            isSearching={isSearching}
            setIsSearching={setIsSearching}
            searchUsers={searchUsers}
            isMobile={isMobile}
          />
          <button
            ref={chatBtnRef}
            className={`cursor-pointer p-3 transition-all duration-300 relative ${
              isChatOpen
                ? "text-[var(--neon-color)] scale-110"
                : "text-[var(--border-100)]"
            } hover:text-[var(--neon-color)] hover:scale-110`}
            onClick={onChatToggle}
          >
            <MessageCircle size={24} />
            {unreadMessageCount > 0 && (
              <span className="absolute p-[0.65rem] -top-1 -right-0 text-[var(--neon-color)] bg-white/10 text-sm rounded-full h-2 w-2 flex items-center justify-center">
                {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
              </span>
            )}
          </button>
          <button
            ref={notificationBtnRef}
            className={`cursor-pointer p-3 text-[var(--border-100)] hover:text-[var(--neon-color)] hover:scale-110 transition-all duration-300 relative ${
              isNotificationOpen
                ? "text-[var(--neon-color)] scale-110"
                : "text-whitesmoke"
            }`}
            onClick={onNotificationToggle}
          >
            <Bell size={24} />
            {unreadCount > 0 && (
              <span className="absolute p-[0.65rem] -top-1 -right-0 text-[var(--neon-color)] bg-white/10 text-sm rounded-full h-2 w-2 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          <button
            ref={profileBtnRef}
            className={`cursor-pointer p-3 pr-0 transition-all duration-300 ${
              isProfileOpen
                ? "text-[var(--neon-color)] scale-110"
                : "text-whitesmoke"
            } hover:text-[var(--neon-color)] hover:scale-110`}
            onClick={onProfileToggle}
          >
            <div
              className={`w-6.5 rounded-full h-6.5 ${
                !useravatar &&
                "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center"
              }`}
            >
              {useravatar ? (
                <img
                  src={useravatar}
                  alt="User avatar"
                  className="w-6.5 h-6.5 rounded-full object-cover"
                  onError={(e) => {
                    console.error("Failed to load avatar:", useravatar);
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-[var(--border-100)] rounded-full text-[0.7em] font-semibold">
                  {user?.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
