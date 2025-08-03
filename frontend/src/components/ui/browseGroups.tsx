import { useState, useEffect, useRef, FC } from "react";
import { useGroups } from "@/contexts/GroupsContext";
import { motion } from "framer-motion";
import { FaUserPlus } from "react-icons/fa";
import { Group } from "@/types/entities/group.entity";

interface BrowseGroupsProps {
  show: boolean;
  setShowBrowser: (value: boolean) => void;
  onGroupClick: (group: Group) => void;
}

const BrowseGroups: FC<BrowseGroupsProps> = ({
  show,
  setShowBrowser,
  onGroupClick,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const { allGroups: channels, userGroups, sendGroupJoinRequest } = useGroups();

  const safeChannels = Array.isArray(channels) ? channels : [];
  const userGroupIds = Array.isArray(userGroups)
    ? userGroups.map((g) => g.id)
    : [];

  const formattedChannels = safeChannels.map((group) => ({
    id: group.id,
    title: group.title || "Unnamed Group",
    avatar: group.avatar
      ? `https://localhost:8080${group.avatar}`
      : "/default-group-avatar.png",
    leader_id: group.leader_id,
    description: group.description || "",
    created_at: group.created_at
  }));

  const filteredChannels = formattedChannels.filter((channel) =>
    channel.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (
        target.closest("#browseIcon") ||
        target.closest(".group-popup") ||
        containerRef.current?.contains(target)
      ) {
        return;
      }

      if (containerRef.current && !containerRef.current.contains(target)) {
        setShowBrowser(false);
      }
    };

    if (show) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [show, setShowBrowser]);

  const [animationDone, setAnimationDone] = useState(false);

  return (
    <>
      <motion.div
        ref={containerRef}
        initial={{ height: "20vh", opacity: 0 }}
        animate={{ height: "34vh", opacity: 1 }}
        exit={{ height: "20vh", opacity: 0 }}
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 20,
          duration: 0.5,
        }}
        className="absolute bottom-[5.2rem] right-0 w-35 z-30 bg-gradient-to-b from-[var(--browse)]/60 to-transparent border-t border-[var(--neon-border)] flex flex-col rounded-2xl"
        onAnimationComplete={() => setAnimationDone(true)}
        onAnimationStart={() => setAnimationDone(false)}
      >
        <div className="flex items-center justify-center p-4 pb-3 relative">
          <h3 className="text-[1.3em] cursor-default font-semibold text-[var(--neon-color)] mr-2">
            Channels
          </h3>
        </div>

        <div className="mx-3 relative">
          <input
            id="group-search"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`peer w-full bg-transparent outline-none placeholder-whitesmoke text-[var(--border-100)] text-xs
                            border-b border-[var(--neon-border)] focus:border-[var(--neon-color)] rounded-md px-3 py-2 mb-3 transition duration-300 ease
                            `}
            autoFocus
          />
        </div>
        <div
          className={`p-2 overflow-x-hidden ${
            animationDone ? "overflow-y-auto" : "overflow-y-hidden"
          } scroll scrollBar-Style`}
        >
          <motion.div className="space-y-2 pt-0">
            {filteredChannels.length === 0 ? (
              <div className="text-center text-[var(--text)] text-sm py-4">
                {searchTerm ? "No channels found" : "No channels available"}
              </div>
            ) : (
              filteredChannels.map((channel) => {
                const isMember = userGroupIds.includes(channel.id);
                return (
                  <div
                    key={channel.id}
                    className="h-[2.9rem] flex items-center gap-2 p-2 rounded-md transition-all duration-300 scale-90 hover:scale-100 hover:bg-white/10 cursor-pointer text-[--text]"
                    title={channel.title}
                    onClick={() => onGroupClick(channel)}
                  >
                    {channel.avatar !== "/default-group-avatar.png" ? (
                      <img
                        src={channel.avatar}
                        alt={channel.title}
                        className="w-8 h-8 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const nextSibling = e.currentTarget
                            .nextElementSibling as HTMLElement;
                          if (nextSibling) {
                            nextSibling.style.display = "flex";
                          }
                        }}
                      />
                    ) : null}
                    <div
                      className={`w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center text-[var(--text)] font-semibold text-sm ${
                        channel.avatar !== "/default-group-avatar.png"
                          ? "hidden"
                          : "flex"
                      }`}
                    >
                      {channel.title.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[0.8em] truncate flex-1">
                      {channel.title}
                    </span>
                    {/* Show join icon if not already a member */}
                    {!isMember && (
                      <button
                        className="ml-auto text-[var(--border-100)] cursor-pointer hover:text-[var(--neon-color)] transition"
                        title="Request to join"
                        onClick={(e) => {
                          e.stopPropagation();
                          sendGroupJoinRequest(channel.id);
                        }}
                      >
                        <FaUserPlus size={18} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </motion.div>
        </div>
      </motion.div>
    </>
  );
};

export default BrowseGroups;
