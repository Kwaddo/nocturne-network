import { UserListEntry } from "@/types/entities/websocket.entity";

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
    <div className="flex items-center justify-between p-4 border-b border-gray-600">
      <h3 className="text-white font-semibold">
        {selectedUser ? selectedUser.username : "Chat"}
        {selectedUserIsTyping && " [is typing...]"}
      </h3>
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
