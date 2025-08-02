import { formatTime } from "@/lib/date";
import { UserListEntry } from "@/types/entities/websocket.entity";

interface UserListProps {
  users: UserListEntry[];
  currentUserId?: number;
  onUserSelect: (user: UserListEntry) => void;
}

const UserList = ({ users, currentUserId, onUserSelect }: UserListProps) => {
  const filteredUsers = users.filter((u) => u.user_id !== currentUserId);

  return (
    <div className="h-full overflow-y-auto p-2 scrollBar-Style2">
      {filteredUsers.length === 0 ? (
        <div className="text-center text-[var(--text)] mt-8 text-lg">
          <img
            src="/moataz.svg"
            alt="Upload"
            title="Moataz"
            className="w-16 h-16 mx-auto mb-4"
          />
          Go message someone!
        </div>
      ) : (
        filteredUsers.map((chatUser) => (
          <button
            key={chatUser.user_id}
            onClick={() => onUserSelect(chatUser)}
            className="w-full p-3 text-left hover:bg-[var(--gray-700)] rounded-lg transition-colors mb-1"
          >
            <div className="flex items-center space-x-3 w-full">
              <div
                className={`w-6.5 rounded-full h-6.5 p-5 ${
                  !chatUser.avatar &&
                  "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)]"
                }  flex items-center justify-center`}
              >
                {chatUser.avatar ? (
                  <img
                    src={"https://localhost:8080" + chatUser.avatar}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-[var(--text)] font-semibold">
                    {chatUser.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="w-full">
                <div className="text-[var(--text)] font-medium flex gap-2 items-center justify-between w-full">
                  <span className="text-[var(--text)]/80">
                    {chatUser.username}
                  </span>
                  <div className="text-[var(--text)] text-sm flex justify-center items-center w-2">
                    {chatUser.online ? (
                      <div className="w-1.5 h-1.5 border rounded-full bg-green-500 shadow-[0_0_8px_2px_#22c55e]" />
                    ) : (
                      <div className="w-1.5 h-1.5 bg-[var(--placeholder-500)] rounded-full" />
                    )}
                  </div>
                  <span className="text-[var(--text)] ml-auto text-sm">
                    {formatTime(chatUser.lastMessageTime || new Date())}
                  </span>
                </div>
                <div className="text-[var(--text)] truncate text-sm">
                  {chatUser.lastMessage ? chatUser.lastMessage : ""}
                </div>
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  );
};

export default UserList;
