import { UserListEntry } from "@/types/entities/websocket.entity";
import TypingIndicator from "./typing";

interface ChatHeaderProps {
  selectedUser: UserListEntry | null;
  selectedUserIsTyping: boolean;
  onBackClick: () => void;
  onClose: () => void;
}

const ChatHeader = ({
  selectedUser,
  selectedUserIsTyping,
  onBackClick,
  onClose,
}: ChatHeaderProps) => {
  return (
    <div className="flex items-center justify-between p-3 border-b border-gray-600">

      {selectedUser && <div className={`w-6 h-6 ${selectedUser.avatar ? 'bg-none' : 'bg-gradient-to-b from-[#003852] to-[#000F1A]'} rounded-full flex items-center justify-center`}>
        {selectedUser.avatar ?
          <img src={"http://localhost:8080" + selectedUser.avatar} /> :
          <span className="text-white font-semibold">
            {selectedUser.username.charAt(0).toUpperCase()}
          </span>}
      </div>}
      <div className="flex-1 ml-2">
        <p className="text-neonBlue font-semibold text-lg">
          {selectedUser ? selectedUser.username : "Chat"}
        </p>
      </div>
      <div className="flex space-x-2">
        {selectedUser && (
          <button
            onClick={onBackClick}
            className="text-gray-400 hover:text-white"
          >
            ←
          </button>
        )}
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          ✕
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
