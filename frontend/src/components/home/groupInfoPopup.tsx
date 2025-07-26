import { MouseEvent, FC, useEffect, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { useGroups } from "@/contexts/GroupsContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { GroupMember } from "@/types/entities/group.entity";
import { createPortal } from "react-dom";
import GroupMembers from "../group/container/members";

interface GroupInfoProps {
  group: {
    id: number;
    name: string;
    icon: string;
    description?: string;
  } | null;
  onClose: () => void;
  onRequestJoin?: (groupId: number) => void;
}

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const popupVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: -20,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const GroupInfo: FC<GroupInfoProps> = ({ group, onClose, onRequestJoin }) => {
  const { userGroups, deleteGroup, getGroupMembers } = useGroups();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState<Promise<GroupMember[]>>(
    Promise.resolve([])
  );

  useEffect(() => {
    if (group?.id) {
      setMembers(getGroupMembers(group.id));
    }
  }, [group?.id, getGroupMembers]);

  if (group?.icon === "/default-group-avatar.png") {
    group.icon = "";
  }
  const isMember = group ? userGroups.some((g) => g.id === group.id) : false;
  const isLeader =
    user &&
    group &&
    userGroups.find((g) => g.id === group.id && g.leader_id === user.id);

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleDeleteGroup = () => {
    if (
      window.confirm(
        "Are you sure you want to delete this group? This action cannot be undone."
      )
    ) {
      deleteGroup(group!.id);
      navigate("/");
    }
  };

  return createPortal(
    <AnimatePresence>
      {group && (
        <motion.div
          className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleBackdropClick}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
        >
          <motion.div
            className="bg-[#00131c] rounded-2xl p-6 w-[320px] shadow-lg flex flex-col items-center relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-white text-xl"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>
            {group.icon ? (
              <img
                src={group.icon}
                alt={group.name}
                className="w-16 h-16 rounded-full object-cover mb-3"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const nextSibling = e.currentTarget
                    .nextElementSibling as HTMLElement;
                  if (nextSibling) {
                    nextSibling.style.display = "flex";
                  }
                }}
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-2xl mb-3">
                {group.name.charAt(0).toUpperCase()}
              </div>
            )}
            <h2 className="text-xl font-semibold text-neonBlue mb-2">
              {group.name}
            </h2>
            {group.description && (
              <p className="text-sm text-gray-300 mb-2 text-center">
                {group.description}
              </p>
            )}
            {/* Show full members list under description */}
            <div className="w-full flex justify-center mb-2">
              <GroupMembers members={members} user={user} inHeader={false} />
            </div>
            {!isMember && (
              <button
                className="mt-4 px-4 py-2 bg-neonBlue text-white rounded-lg hover:bg-blue-600 transition"
                onClick={() => onRequestJoin && onRequestJoin(group.id)}
              >
                Request to Join
              </button>
            )}
            {isLeader && (
              <div className="flex gap-3 mt-4">
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-800 transition"
                  onClick={handleDeleteGroup}
                >
                  Delete Group
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default GroupInfo;
