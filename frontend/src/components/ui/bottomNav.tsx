import { useState } from "react";
import { FaUsers } from "react-icons/fa";
import { MdGroupAdd } from "react-icons/md";
import { AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import BrowseGroups from "./browseGroups";
import { useGroups } from "@/hooks/useGroups";

const utils = [
  { icon: <MdGroupAdd size={26} />, name: "Create Channel", tooltip: "Create" },
  { icon: <FaUsers size={26} />, name: "Browse Channels", tooltip: "Browse" },
];

const BottomNav = () => {
  const [showBrowser, setShowBrowser] = useState(false);
  const {
    allGroups,
    userGroups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
  } = useGroups();

  const formattedChannels = allGroups.map((group) => ({
    id: group.id,
    name: group.title,
    icon: group.avatar_url
      ? `http://localhost:8080${group.avatar_url}`
      : "/default-group-avatar.png",
  }));

  return (
    <nav className="fixed bottom-0 left-0 w-full z-40">
      <div className="relative max-w-5xl mx-auto z-40 h-20.5 bg-black/40 backdrop-blur-md border-t border-neonBlueBorder rounded-t-3xl shadow-[0_-2px_20px_rgba(255,255,255,0.05)] px-5 flex justify-between items-center gap-2 md:gap-4">
        <AnimatePresence>
          {showBrowser && (
            <BrowseGroups
              show={showBrowser}
              setShowBrowser={setShowBrowser}
              channels={formattedChannels}
            />
          )}
        </AnimatePresence>

        <div className="flex flex-1 gap-3 overflow-x-auto no-scrollbar">
          {isLoading ? (
            <div className="text-xs text-gray-400 p-2">Loading groups...</div>
          ) : error ? (
            <div className="text-xs text-red-400 p-2">Error loading groups</div>
          ) : (
            userGroups?.map((group) => (
              <Link
                key={group.id}
                to={`/channel/${group.id}`}
                className="flex flex-col mb-3 items-center justify-center rounded-2xl text-whitesmoke group cursor-pointer transition-all shadow-sm"
              >
                <div className="relative h-4 w-[50px]">
                  <div
                    title={group.title}
                    className="absolute bg-black p-1 pb-0 left-1/2 group-hover:text-neonBlue -translate-x-1/2 text-xs text-white opacity-0 group-hover:opacity-100 group-hover:-translate-y-1.5 transition-all duration-300 pointer-events-none max-w-20 truncate whitespace-nowrap text-center"
                  >
                    {group.title}
                  </div>
                </div>
                <img
                  src={
                    group.avatar_url
                      ? `http://localhost:8080${group.avatar_url}`
                      : "/default-group-avatar.png"
                  }
                  alt={group.title}
                  className="w-8 h-8 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/default-group-avatar.png";
                  }}
                />
              </Link>
            ))
          )}
        </div>

        <div className="h-full w-px bg-gradient-to-b from-transparent via-neonBlueBorder to-transparent" />

        <div className="flex gap-2 sm:gap-3">
          {utils.map((item) => (
            <div key={item.name} className="relative group">
              <button
                id={item.tooltip === "Browse" ? "browseIcon" : "createIcon"}
                onClick={
                  item.tooltip === "Browse"
                    ? () => setShowBrowser((prev) => !prev)
                    : () => console.log("Create Channel")
                }
                className={`flex peer cursor-pointer items-center justify-center size-10 rounded-xl transition-all shadow-sm ${
                  showBrowser && item.tooltip === "Browse"
                    ? "text-neonBlue"
                    : "text-whitesmoke hover:text-neonBlue"
                }`}
              >
                {item.icon}
              </button>

              <span
                className={`absolute bottom-7 left-1/2 -translate-x-1/2 px-2 py-1 text-xs rounded-md shadow-lg transition-all duration-300 pointer-events-none
                    ${
                      item.tooltip === "Browse" && showBrowser
                        ? "opacity-100 -translate-y-1 text-neonBlue"
                        : "opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 peer-hover:text-neonBlue"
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
  );
};

export default BottomNav;
