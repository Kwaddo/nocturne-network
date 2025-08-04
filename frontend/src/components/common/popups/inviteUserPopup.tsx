import { useEffect, useMemo, useState } from "react";
import { useConnection } from "@/hooks/useConnection";
import Input from "@/components/ui/input";
import Button from "@/components/ui/defaultbutton";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { GroupMember } from "@/types/entities/group.entity";
import { ChevronLeft, ClockFading, UserRoundPlus } from "lucide-react";
import { backdropVariants, popupVariants } from "@/lib/popups";
import { FollowerList, FollowingList } from "@/types/dto/connection.dto";

interface InviteUserPopupProps {
  open: boolean;
  onClose: () => void;
  onInvite: (userId: number) => void;
  members: Promise<GroupMember[]>;
}

interface SimpleUser {
  user_id: number;
  username: string;
  avatar: string;
}

export function InviteUserPopup({
  open,
  onClose,
  onInvite,
  members,
}: InviteUserPopupProps) {
  const { user } = useAuth();
  const { followersList, followingList } = useConnection(user?.username);
  const [searchInput, setSearchInput] = useState("");
  const [membersList, setMembersList] = useState<GroupMember[]>([]);
  const [invited, setInvited] = useState<{ [userId: number]: boolean }>({});

  useEffect(() => {
    if (members) {
      members.then(setMembersList).catch(console.error);
    }
  }, [members]);

  const combinedUsers: SimpleUser[] = useMemo(() => {
    const usersMap = new Map<number, SimpleUser>();
    const memberIds = new Set(membersList.map((member) => member.id));

    followersList.forEach((connection: FollowerList) => {
      if (connection.from_user_id && !memberIds.has(connection.from_user_id)) {
        usersMap.set(connection.from_user_id, {
          user_id: connection.from_user_id,
          username:
            connection.from_username || `User ${connection.from_user_id}`,
          avatar: connection.from_user_avatar,
        });
      }
    });

    followingList.forEach((connection: FollowingList) => {
      if (connection.to_user_id && !memberIds.has(connection.to_user_id)) {
        usersMap.set(connection.to_user_id, {
          user_id: connection.to_user_id,
          username: connection.to_username || `User ${connection.to_user_id}`,
          avatar: connection.to_user_avatar,
        });
      }
    });

    return Array.from(usersMap.values());
  }, [followersList, followingList, membersList]);

  const filteredUsers = useMemo(() => {
    if (searchInput.trim() === "") {
      return combinedUsers;
    } else {
      const searchTerm = searchInput.toLowerCase();
      return combinedUsers.filter((user) =>
        user.username.toLowerCase().includes(searchTerm)
      );
    }
  }, [searchInput, combinedUsers]);

  useEffect(() => {
    if (open) {
      setSearchInput("");
    }
  }, [open, combinedUsers]);

  const handleInvite = (userId: number) => {
    onInvite(userId);
    setInvited((prev) => ({ ...prev, [userId]: true }));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md rounded-2xl bg-black/60"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className={`bg-gradient-to-b from-[var(--from-post)] to-[var(--to-post)] backdrop-blur-xl w-full h-full rounded-2xl p-6 relative flex flex-col`}
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={onClose}
                className="absolute top-2 left-2 cursor-pointer text-[var(--text)] hover:text-[var(--neon-color)] text-xl"
                aria-label="Close"
              >
                <ChevronLeft />
              </button>
              <h3 className="text-xl font-semibold text-[var(--neon-color)] my-4">
                Invite Users
              </h3>
            </div>

            {combinedUsers.length > 0 && (
              <div className="mb-1">
                <Input
                  id="search"
                  type="text"
                  name="search"
                  value={searchInput}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setSearchInput(e.target.value)
                  }
                  label="Search..."
                  className={`peer ${
                    searchInput
                      ? "border-[var(--neon-color)]"
                      : "border-gray-600"
                  } focus:border-[var(--neon-color)] text-sm`}
                  labelClassName={`${
                    searchInput ? "text-[var(--neon-color)]" : "text-gray-400"
                  } peer-placeholder-shown:text-gray-500 peer-focus:text-[var(--neon-color)]`}
                  required
                />
              </div>
            )}

            <div className="space-y-2 overflow-y-auto scrollBar-Style2 flex-1">
              {filteredUsers.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  {combinedUsers.length === 0
                    ? "No users available"
                    : "No matching users found"}
                </p>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.user_id}
                    className="flex items-center justify-between gap-3 bg-muted/30 px-4 py-3 bg-white/5 rounded-md hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full ${
                          !user.avatar &&
                          "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-profile)]"
                        }  flex items-center justify-center`}
                      >
                        {user.avatar ? (
                          <img
                            src={"https://localhost:8080" + user.avatar}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-xs font-semibold">
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-medium text-white">
                        {user.username}
                      </span>
                    </div>
                    <Button
                      onClick={() => handleInvite(user.user_id)}
                      className="text-xs px-3 py-1 flex"
                      disabled={invited[user.user_id]}
                    >
                      {invited[user.user_id] ? (
                        <div className="flex items-center gap-1">
                          <ClockFading size={13} />
                          Pending
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <UserRoundPlus size={13} />
                          Invite
                        </div>
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default InviteUserPopup;
