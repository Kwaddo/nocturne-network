import { MouseEvent, FC, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGroups } from "@/contexts/GroupsContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Group, GroupMember } from "@/types/entities/group.entity";
import { createPortal } from "react-dom";
import { backdropVariants, popupVariants } from "@/lib/popups";
import GroupMembers from "../../group/container/members";
import Button from "@/components/ui/defaultbutton";
import { ChevronLeft } from "lucide-react";
import { FaCrown } from "react-icons/fa";
import { Link } from "react-router-dom";

interface GroupInfoProps {
  group: Group | null;
  onClose: () => void;
  onRequestJoin?: (groupId: number) => void;
}

const GroupInfo: FC<GroupInfoProps> = ({ group, onClose, onRequestJoin }) => {
  const { userGroups, deleteGroup, getGroupMembers, leaveGroup } = useGroups();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<"info" | "members">("info");
  const [search, setSearch] = useState("");

  const [members, setMembers] = useState<Promise<GroupMember[]>>(
    Promise.resolve([])
  );

  const [resolvedMembers, setResolvedMembers] = useState<GroupMember[]>([]);

  useEffect(() => {
    if (group?.id) {
      setMembers(getGroupMembers(group.id));
    }
  }, [group?.id, getGroupMembers]);

  useEffect(() => {
    let isMounted = true;

    members.then((data) => {
      if (isMounted) {
        setResolvedMembers(data);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [members]);

  if (group?.avatar === "/default-group-avatar.png") {
    group.avatar = "";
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
          className="fixed inset-0 group-popup backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleBackdropClick}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
        >
          <motion.div
            className="bg-[var(--to-post)] border border-[var(--gray-700)] rounded-2xl p-6 w-[320px] shadow-lg flex flex-col items-center relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              className="absolute top-2 right-3.5 transition-all text-[var(--gray-700)] hover:scale-110 hover:text-red-500 text-xl cursor-pointer"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>

            {view === "info" ? (
              <>
                <div className="flex flex-col w-full items-center gap-1">
                  {group.avatar ? (
                    <img
                      src={group.avatar}
                      alt={group.title}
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
                    <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-profile)] flex items-center justify-center text-[var(--text)] font-bold text-2xl mb-3">
                      {group.title.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <h3 className="text-2xl font-semibold text-[var(--neon-color)] mb-2">
                    {group.title}
                  </h3>
                </div>

                <div className="my-2 w-full">
                  <div className="flex w-full gap-2 items-center">
                    {" "}
                    <p>Group Description</p>{" "}
                  </div>
                  {group.description ? (
                    <p className="text-[0.78em] my-3 break-all text-gray-300">
                      {group.description}
                    </p>
                  ) : (
                    <p className="text-[0.78em] my-5 text-gray-300 text-center">
                      No description available
                    </p>
                  )}
                </div>

                {/* Show full members list under description */}
                <div className="w-full flex justify-center truncate">
                  <GroupMembers
                    members={members}
                    user={user}
                    inHeader={false}
                  />
                </div>

                <div className="flex w-full gap-3 justify-center">
                  <Button
                    className="mt-5 text-xs border-[var(--border-100)] text-[var(--border-100)] hover:text-[var(--neon-color)] hover:border-[var(--neon-color)] p-2 px-4"
                    onClick={() => {
                      setView("members");
                      setSearch("");
                    }}
                  >
                    View Members
                  </Button>
                  {isLeader ? (
                    <Button
                      className="mt-5 text-xs border-[var(--border-100)] p-2 px-4 text-[var(--border-100)] hover:text-[var(--neon-color)] hover:border-[var(--neon-color)] "
                      onClick={handleDeleteGroup}
                    >
                      Delete Group
                    </Button>
                  ) : !isMember ? (
                    <Button
                      className="mt-5 text-xs p-2 px-4 border-[var(--border-100)] text-[var(--border-100)] hover:text-[var(--neon-color)] hover:border-[var(--neon-color)]"
                      onClick={() => onRequestJoin && onRequestJoin(group.id)}
                    >
                      Request to Join
                    </Button>
                  ) : (
                    <Button
                      className="mt-5 text-xs p-2 px-4 border-[var(--border-100)] text-[var(--border-100)] hover:text-[var(--neon-color)] hover:border-[var(--neon-color)]"
                      onClick={async () => {
                        await leaveGroup(group.id)
                        navigate("/")
                      }}
                    >
                      Leave Group
                    </Button>
                  )}

                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setView("info")} // or whatever state controls going back
                  className="hover:text-[var(--neon-color)] text-gray-400 transition-all cursor-pointer absolute top-3 left-2"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex w-full items-center justify-center mb-2">
                  <input
                    id="search"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`peer w-[85%] bg-transparent outline-none placeholder-whitesmoke text-slate-300 text-xs
                            border-b border-[var(--neon-border)] focus:border-[var(--neon-color)] rounded-md px-3 py-2 mb-3 transition duration-300 ease
                            shadow-sm focus:shadow`}
                    autoFocus
                  />
                </div>

                <div className="flex flex-col gap-2 min-h-50 max-h-90 overflow-y-auto w-full">
                  {resolvedMembers
                    .filter((user: GroupMember) =>
                      user.username.toLowerCase().includes(search.toLowerCase())
                    )
                    .map((user: GroupMember) => (
                      <Link to={"/profile/" + user.username}>
                        <div
                          key={user.id}
                          className="flex w-full items-center gap-3 p-2 hover:bg-white/10 transition rounded-lg"
                        >
                          <div className="flex items-center relative">
                            {user.avatar ? (
                              <img
                                src={"https://localhost:8080" + user.avatar}
                                alt="avatar"
                                className="w-8 h-8 rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-profile)] flex items-center justify-center text-[var(--text)] font-bold text-sm">
                                {group.title.charAt(0).toUpperCase()}
                              </div>
                            )}
                            {user.id === group.leader_id && (
                              <span
                                className={`absolute -top-1 -right-1 bg-black/20 rounded-full p-[2px]`}
                              >
                                <FaCrown
                                  className="text-yellow-400"
                                  size={11}
                                  title="Leader"
                                />
                              </span>
                            )}
                          </div>
                          <span className="text-[var(--border-100)] text-sm">
                            {user.username}
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default GroupInfo;
