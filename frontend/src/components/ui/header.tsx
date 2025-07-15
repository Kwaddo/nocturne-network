import { RefObject } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { Bell, MessageCircle, CircleUserRound } from "lucide-react";
import { Link } from "react-router-dom";

const Header = ({
  onProfileToggle,
  onChatToggle,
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
    ? `http://localhost:8080${user.avatar}`
    : null;
  const { unreadCount } = useNotifications();

  return (
    <header className="relative w-full h-18 flex items-center justify-between px-6 bg-transparent">
      <Link to={"/"} className="">
        <h1 className="text-3xl font-bold text-neonBlue">Nocturne</h1>
      </Link>
      <div className="flex items-center z-20">
        <button
          ref={chatBtnRef}
          className={`cursor-pointer p-3 transition-all duration-300 ${
            isChatOpen ? "text-neonBlue scale-110" : "text-whitesmoke"
          } hover:text-neonBlue hover:scale-110`}
          onClick={onChatToggle}
        >
          <MessageCircle size={24} />
        </button>
        <button
          ref={notificationBtnRef}
          className={`cursor-pointer p-3 hover:text-neonBlue hover:scale-110 transition-all duration-300 relative ${
            isNotificationOpen ? "text-neonBlue scale-110" : "text-whitesmoke"
          }`}
          onClick={onNotificationToggle}
        >
          <Bell size={24} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
        <button
          ref={profileBtnRef}
          className={`cursor-pointer p-3 pr-0 transition-all duration-300 ${
            isProfileOpen ? "text-neonBlue scale-110" : "text-whitesmoke"
          } hover:text-neonBlue hover:scale-110`}
          onClick={onProfileToggle}
        >
          {useravatar ? (
            <img
              src={useravatar}
              alt="User avatar"
              className="w-6 h-6 rounded-full object-cover"
              onError={(e) => {
                console.error("Failed to load avatar:", useravatar);
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <CircleUserRound size={24} />
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
