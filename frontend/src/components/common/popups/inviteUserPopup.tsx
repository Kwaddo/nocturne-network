import { useEffect, useMemo, useState } from "react";
import { useConnection } from "@/hooks/useConnection";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { GroupMember } from "@/types/entities/group.entity";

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
    followersList.forEach((connection: any) => {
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
    followingList.forEach((connection: any) => {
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
      console.log("Combined users:", combinedUsers); // Debugging log
    }
  }, [open, combinedUsers]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.98 }}
          transition={{ duration: 0.22, type: "spring", stiffness: 120 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <div className="bg-profileBg max-w-md w-full rounded-xl shadow-xl p-6 relative max-h-[80vh] flex flex-col">
            <button
              onClick={onClose}
              className="absolute top-3 right-4 text-xl text-white/60 hover:text-neonBlue transition"
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-lg font-semibold mb-4 text-white">
              Invite a User
            </h2>
            <div className="mb-4">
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
                } focus:border-neonBlue`}
                labelClassName={`${
                  searchInput ? "text-neonBlue" : "text-gray-400"
                } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                required
              />
            </div>
            <div className="space-y-2 overflow-y-auto flex-1">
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
                    className="flex items-center justify-between gap-3 bg-muted/30 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors"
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
                      onClick={() => onInvite(user.user_id)}
                      className="text-xs px-3 py-1 bg-neonBlue hover:bg-neonBlue/80"
                    >
                      Invite
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default InviteUserPopup;
