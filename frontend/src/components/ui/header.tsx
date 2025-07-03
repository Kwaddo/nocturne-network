import { RefObject } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Bell, MessageCircle, CircleUserRound } from "lucide-react";
import { Link } from "react-router-dom";

const Header = ({
  onProfileToggle,
  onChatToggle,
  isProfileOpen,
  isChatOpen,
  profileBtnRef,
  chatBtnRef,
}: {
  onProfileToggle: () => void;
  onChatToggle: () => void;
  isProfileOpen: boolean;
  isChatOpen: boolean;
  profileBtnRef: RefObject<HTMLButtonElement | null>;
  chatBtnRef?: RefObject<HTMLButtonElement | null>;
}) => {
  const { user } = useAuth();
  const useravatar = user?.avatar
    ? `http://localhost:8080${user.avatar}`
    : null;

  return (
    <header className="relative w-full h-18 flex items-center justify-between px-6 bg-transparent">
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-neonBlueBorder to-transparent pointer-events-none z-10" />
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
        <button className="cursor-pointer p-3 hover:text-neonBlue hover:scale-110 transform-all duration-300">
          <Bell size={24} />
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
