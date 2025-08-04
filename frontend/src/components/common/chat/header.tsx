import { UserListEntry } from "@/types/entities/websocket.entity";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ChatHeaderProps {
  selectedUser: UserListEntry | null;
  selectedUserIsTyping: boolean;
  onBackClick: () => void;
  onClose: () => void;
  unreadMessageCount?: number;
}

const ChatHeader = ({
  selectedUser,
  selectedUserIsTyping,
  onBackClick,
  onClose,
  unreadMessageCount = 0,
}: ChatHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="relative flex items-center justify-between p-3">
      {selectedUser && (
        <button
          onClick={onBackClick}
          className="text-[var(--text3)]/90 hover:text-[var(--neon-color)] text-xl cursor-pointer"
        >
          <ChevronLeft />
        </button>
      )}

      <div className="flex flex-row gap-2 mr-2">
        {selectedUser && (
          <div
            className={`w-8 h-8 ${
              selectedUser.avatar
                ? "bg-none"
                : "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)]"
            } rounded-full flex items-center justify-center cursor-pointer`}
            onClick={() => navigate(`/profile/${selectedUser.username}`)}
          >
            {selectedUser.avatar ? (
              <img
                src={"https://localhost:8080" + selectedUser.avatar}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-semibold">
                {selectedUser.username.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        )}

        <div className="flex-1">
          <div className="text-[var(--text3)]/80 font-semibold text-lg">
            {selectedUser ? (
              <div className="flex gap-2 items-center">
                <div className="truncate max-w-35">
                  {selectedUser?.username}
                </div>
                <div className="text-gray-400 text-sm flex justify-center items-center w-2">
                  {selectedUser?.online ? (
                    <div className="w-1.5 h-1.5 border rounded-full bg-green-500 shadow-[0_0_8px_2px_#22c55e]" />
                  ) : (
                    <div className="w-1.5 h-1.5 bg-[var(--placeholder-500)] rounded-full" />
                  )}
                </div>
                {selectedUserIsTyping && (
                  <span className="text-xs text-[var(--neon-color)] italic">
                    typing...
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Chat</span>
                {unreadMessageCount > 0 && (
                  <div className="p-[0.65rem] -top-1 -right-0 text-[var(--neon-color)] bg-white/10 text-sm rounded-full h-2 w-2 flex items-center justify-center">
                    {unreadMessageCount > 99 ? "99+" : unreadMessageCount}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex space-x-2">
        <button
          onClick={onClose}
          className="text-[var(--text3)]/90 hover:text-red-500 cursor-pointer"
        >
          ✕
        </button>
      </div>

      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[var(--text)] to-transparent rounded-full" />
    </div>
  );
};

export default ChatHeader;
