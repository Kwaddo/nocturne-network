import { UserListEntry } from "@/types/entities/websocket.entity";

interface UserListProps {
  users: UserListEntry[];
  currentUserId?: number;
  onUserSelect: (user: UserListEntry) => void;
}

const UserList = ({ users, currentUserId, onUserSelect }: UserListProps) => {
  return (
    <div className="h-full overflow-y-auto p-2">
      {users
        .filter((u) => u.user_id !== currentUserId)
        .map((chatUser) => (
          <button
            key={chatUser.user_id}
            onClick={() => onUserSelect(chatUser)}
            className="w-full p-3 text-left hover:bg-gray-700 rounded-lg transition-colors mb-1"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                {chatUser.avatar ? 
                <img src={"http://localhost:8080" + chatUser.avatar} /> :
                <span className="text-white font-semibold">
                  {chatUser.username.charAt(0).toUpperCase()}
                </span>}
              </div>
              <div>
                <div className="text-white font-medium">
                  {chatUser.username}
                </div>
                <div className="text-gray-400 text-sm">
                  {chatUser.online ? "Online" : "Offline"}
                </div>
              </div>
            </div>
          </button>
        ))}
    </div>
  );
};

export default UserList;
