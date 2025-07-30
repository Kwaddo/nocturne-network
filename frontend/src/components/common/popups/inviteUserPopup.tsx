import { FC, useState, MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { backdropVariants, popupVariants } from "@/lib/popups";
import { UserListEntry } from "@/types/entities/websocket.entity";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { createPortal } from "react-dom";

interface InviteUserPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (userId: number) => void;
}

const InviteUserPopup: FC<InviteUserPopupProps> = ({
  isOpen,
  onClose,
  onInvite,
}) => {
  const [selectedUser, setSelectedUser] = useState<number>();
  const { users } = useWebSocket();

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleInvite = () => {
    if (selectedUser) {
      onInvite(selectedUser);
      setSelectedUser(undefined);
      onClose();
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleBackdropClick}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
        >
          <motion.div
            className="bg-[#00131c] rounded-2xl p-6 w-[320px] shadow-lg flex flex-col items-center relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              className="absolute top-2 right-2 text-[var(--text)] hover:text-white text-xl"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-xl font-semibold text-[var(--neon-color)] mb-4">
              Invite User to Group
            </h2>
            <select
              value={selectedUser}
              onChange={(e) => {
                const value = e.target.value;
                setSelectedUser(value ? Number(value) : undefined);
              }}
              className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white mb-4 border border-gray-600"
            >
              <option value="">Select a user</option>
              {users?.map((user: UserListEntry) => (
                <option key={user.username} value={user.user_id}>
                  {user.username}
                </option>
              ))}
            </select>
            <button
              className="px-4 py-2 bg-[var(--neon-color)] text-white rounded-lg hover:bg-blue-600 transition"
              onClick={handleInvite}
              disabled={!selectedUser}
            >
              Invite
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default InviteUserPopup;
