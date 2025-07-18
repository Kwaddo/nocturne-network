import { useState } from "react";
import { motion } from "framer-motion";
import { Group } from "@/types/entities/group.entity";
import { useGroups } from "@/contexts/GroupsContext";
import InviteUserPopup from "./InviteUserPopup";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface GroupHeaderProps {
  group: Group;
}

const GroupHeader = ({ group }: GroupHeaderProps) => {
  const [imageError, setImageError] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const { inviteToGroup, deleteGroup } = useGroups();
  const { user } = useAuth();
  const navigate = useNavigate();

  const showImage = group.avatar && !imageError;
  const showLetter = !group.avatar || imageError;

  const handleInvite = (userId: number) => {
    inviteToGroup(group.id, userId);
  };

  const handleDeleteGroup = () => {
    if (
      window.confirm(
        "Are you sure you want to delete this group? This action cannot be undone."
      )
    ) {
      deleteGroup(group.id);
      navigate("/");
    }
  };

  const isLeader = user && user.id === group.leader_id;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="p-6 pb-2"
    >
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            {showImage && (
              <img
                key={group.id}
                src={`http://localhost:8080${group.avatar}`}
                alt={group.title}
                className="w-16 h-16 rounded-full object-cover border-2 border-neonBlueBorder"
                onError={() => setImageError(true)}
              />
            )}
            {showLetter && (
              <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-xl border-2 border-neonBlueBorder">
                {(group.title || "G").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-neonBlue">
                {group.title}
              </h1>
              <p className="text-gray-400">
                Created {new Date(group.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          {group.description && (
            <p className="text-gray-300">{group.description}</p>
          )}
          {isLeader && (
            <div className="flex gap-3 mt-4">
              <button
                className="px-4 py-2 bg-neonBlue text-white rounded-lg hover:bg-blue-600 transition"
                onClick={() => setIsInviteOpen(true)}
              >
                Invite Users
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-800 transition"
                onClick={handleDeleteGroup}
              >
                Delete Group
              </button>
            </div>
          )}
        </div>
      </div>
      <InviteUserPopup
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onInvite={handleInvite}
      />
    </motion.div>
  );
};

export default GroupHeader;
