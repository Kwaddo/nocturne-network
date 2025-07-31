import { useState, FC } from "react";
import { FaUsers } from "react-icons/fa";
import { MdGroupAdd } from "react-icons/md";
import { AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import BrowseGroups from "./browseGroups";
import CreateGroupPopup from "../common/popups/createGroupPopup";
import { useGroups } from "@/contexts/GroupsContext";
import GroupInfo from "../common/popups/groupInfoPopup";

interface BottomNavProps {
  groupId?: number;
}

const utils = [
  { icon: <MdGroupAdd size={26} />, name: "Create Channel", tooltip: "Create" },
  { icon: <FaUsers size={26} />, name: "Browse Channels", tooltip: "Browse" },
];

const BottomNav: FC<BottomNavProps> = ({ groupId }) => {
  const [showBrowser, setShowBrowser] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<null | {
    id: number;
    name: string;
    icon: string;
    description?: string;
  }>(null);

  const {
    userGroups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
    createGroup,
    sendGroupJoinRequest,
  } = useGroups();

  const groups = Array.isArray(userGroups) ? userGroups : [];
  const hasUserGroups = groups.length > 0;

  const handleCreateGroup = (formData: FormData) => {
    createGroup(formData);
  };

  const handleGroupClick = (group: {
    id: number;
    name: string;
    icon: string;
    description?: string;
  }) => {
    setSelectedGroup(group);
  };

  const handleCloseGroupInfo = () => {
    setSelectedGroup(null);
  };

  const handleRequestJoin = (groupId: number) => {
    sendGroupJoinRequest(groupId);
    setSelectedGroup(null);
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 w-full z-40">
        <div className="relative max-w-5xl mx-auto z-40 h-20.5 bg-[var(--nav)]/10 backdrop-blur-md border-t border-[var(--neon-border)] rounded-t-3xl px-5 flex justify-between items-center gap-2 md:gap-4">
          <AnimatePresence>
            {showBrowser && (
              <BrowseGroups
                show={showBrowser}
                setShowBrowser={setShowBrowser}
                onGroupClick={handleGroupClick}
              />
            )}
          </AnimatePresence>

          <div className="flex flex-1 gap-3 overflow-x-auto no-scrollbar">
            {isLoading ? (
              <div className="text-xs text-[var(--text)] p-2 whitespace-nowrap">
                Loading groups...
              </div>
            ) : error ? (
              <div className="text-xs text-red-400 p-2 whitespace-nowrap">
                Error loading groups
              </div>
            ) : !hasUserGroups ? (
              <div className="text-xs text-[var(--placeholder-500)] p-2 whitespace-nowrap">
                No groups yet
              </div>
            ) : (
              groups.map((group) => (
                <Link
                  key={group.id}
                  to={`/channel/${group.id}`}
                  state={{ fromNavigation: true }}
                  className="flex flex-col mb-3 items-center justify-center rounded-2xl text-whitesmoke group cursor-pointer transition-all flex-shrink-0"
                >
                  <div className="relative h-4 w-[50px]">
                    <div
                      title={group.title || "Unnamed Group"}
                      className="absolute p-1 pb-0 left-1/2 -translate-x-1/2 text-xs text-[var(--text)] opacity-0 group-hover:opacity-100 group-hover:-translate-y-1.5 transition-all duration-300 pointer-events-none max-w-20 truncate whitespace-nowrap text-center"
                    >
                      {group.title || "Unnamed Group"}
                    </div>
                  </div>
                  {group.avatar ? (
                    <img
                      src={`https://localhost:8080${group.avatar}`}
                      alt={group.title || "Group"}
                      className={`w-8 h-8 rounded-full object-cover ${
                        groupId === group.id ? "border-2 border-[var(--neon-color)]" : ""
                      }`}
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
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[var(--border-100)] font-semibold text-sm ${
                      group.avatar ? "hidden" : "flex"
                    } ${
                      groupId === group.id
                        ? "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] border-2 border-[var(--neon-color)]"
                        : "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)]"
                    }`}
                  >
                    {(group.title || "G").charAt(0).toUpperCase()}
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="h-full w-px bg-gradient-to-b from-transparent via-[var(--neon-border)] to-transparent" />

          <div className="flex gap-2 sm:gap-3 flex-shrink-0">
            {utils.map((item) => (
              <div key={item.name} className="relative group">
                <button
                  id={item.tooltip === "Browse" ? "browseIcon" : "createIcon"}
                  onClick={
                    item.tooltip === "Browse"
                      ? () => setShowBrowser((prev) => !prev)
                      : () => setShowCreateGroup(true)
                  }
                  className={`flex peer cursor-pointer items-center justify-center size-10 rounded-xl transition-all ${
                    showBrowser && item.tooltip === "Browse"
                      ? "text-[var(--neon-color)]"
                      : "text-whitesmoke hover:text-[var(--neon-color)]"
                  }`}
                >
                  {item.icon}
                </button>

                <span
                  className={`absolute bottom-7 left-1/2 -translate-x-1/2 px-2 py-1 text-xs rounded-md transition-all duration-300 pointer-events-none whitespace-nowrap
                      ${
                        item.tooltip === "Browse" && showBrowser
                          ? "opacity-100 -translate-y-1 text-[var(--neon-color)]"
                          : "opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 peer-hover:text-[var(--neon-color)]"
                      }
                      `}
                >
                  {item.tooltip}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      <CreateGroupPopup
        isOpen={showCreateGroup}
        onSubmit={handleCreateGroup}
        onClose={() => setShowCreateGroup(false)}
      />

      <GroupInfo
        group={selectedGroup}
        onClose={handleCloseGroupInfo}
        onRequestJoin={handleRequestJoin}
      />
    </>
  );
};

export default BottomNav;
