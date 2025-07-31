import { useEffect, useMemo, useState } from "react";
import { useConnection } from "@/hooks/useConnection";
import Input from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { GroupMember } from "@/types/entities/group.entity";
import { ClockFading, UserRoundPlus } from "lucide-react";
import { backdropVariants, popupVariants } from "@/lib/popups";
import { useIsMobile } from "@/hooks/useMobile";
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
  const isMobile = useIsMobile();

  // Resolve the members Promise and store in state
  useEffect(() => {
    if (members) {
      members.then(setMembersList).catch(console.error);
    }
  }, [members]);

  // Merge followers and following without duplicates, excluding existing members
  const combinedUsers: SimpleUser[] = useMemo(() => {
    const usersMap = new Map<number, SimpleUser>();
    const memberIds = new Set(membersList.map((member) => member.id));

    // Process followers - these are users who follow the current user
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

    // Process following - these are users the current user follows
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

  // Filter users based on search input - computed directly instead of using state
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

  // Reset search input when popup opens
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
            className={`bg-profileBg backdrop-blur-xl ${
              isMobile ? "w-70" : "w-85"
            } rounded-xl p-6 relative max-h-[60vh] flex flex-col`}
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-neonBlue">
                Invite Users
              </h3>
              <button
                onClick={onClose}
                className="text-2xl text-white/70 hover:text-red-500 cursor-pointer transition mb-2"
                aria-label="Close"
              >
                ×
              </button>
            </div>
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
                  searchInput ? "border-neonBlue" : "border-gray-600"
                } focus:border-neonBlue text-sm`}
                labelClassName={`${
                  searchInput ? "text-neonBlue" : "text-gray-400"
                } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                required
              />
            </div>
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
                          "bg-gradient-to-b from-[#003852] to-[#000F1A]"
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
