import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  MessageSquare,
  SmilePlus,
  Trash,
  Share2,
  Check,
  MoreVertical,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "@/hooks/useMobile";

type PostSidebarProps = {
  reactionEmojis: Record<string, string>;
  viewerReaction?: string;
  showReactions: boolean;
  isAddingReaction: boolean;
  onReactionClick: (type: string) => void;
  toggleReactions: () => void;
  commentCount: number;
  postId?: number;
  zIndex?: number;
  onToggleComments?: () => void;
  showComments: boolean;
  canDeletePost?: boolean | null;
  showDeleteConfirm?: number | null;
  setShowDeleteConfirm?: (id: number | null) => void;
  onDelete?: (id: number) => void;
  isDeleting?: boolean;
};

const PostSidebar = ({
  reactionEmojis,
  viewerReaction,
  showReactions,
  isAddingReaction,
  onReactionClick,
  toggleReactions,
  commentCount,
  postId,
  onToggleComments,
  showComments,
  canDeletePost,
  onDelete,
  isDeleting,
}: PostSidebarProps) => {
  const { user } = useAuth();
  const [reacted, setReacted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const isMobile = useIsMobile();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  const reactionEmojiVariants = {
    initial: { scale: 0.7, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: { type: "spring" as const, stiffness: 300, damping: 20 },
    },
    exit: { scale: 0.7, opacity: 0, transition: { duration: 0.1 } },
  };

  const handleShare = async () => {
    if (!postId) return;
    const url = `${window.location.origin}/?post=${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
      setShowMenu(false);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu((prev) => !prev);
  };

  const handleConfirmDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (postId) {
      onDelete?.(postId);
      setShowMenu(false);
    }
  };

  return (
    <div
      className={`relative z-10 flex items-center w-[7.5rem] px-2 mr-[1rem] pt-1 ${
        showComments && !isMobile
          ? "border border-b-transparent border-r-transparent border-l-[var(--neon-color)] border-t-[var(--neon-color)] rounded-br-xl rounded-tl-4xl"
          : ""
      }`}
    >
      <div className="relative">
        <button
          className={`p-2 rounded-full outline-none transition-all cursor-pointer hover:text-[var(--neon-color)] duration-200 ${
            showReactions || reacted
              ? "text-[var(--neon-color)]"
              : "text-[var(--border-100)]"
          }`}
          onClick={toggleReactions}
          disabled={isAddingReaction || !user}
        >
          {isAddingReaction ? (
            <div className="size-4.5 flex items-center justify-center">...</div>
          ) : (
            <AnimatePresence mode="wait">
              {user && viewerReaction ? (
                <motion.button
                  key={viewerReaction}
                  className="p-2 w-11 h-11 flex items-center justify-center rounded-full outline-none transition-all cursor-pointer text-neonBlue duration-200 hover:scale-110"
                  onClick={() => {
                    onReactionClick(viewerReaction);
                    setReacted(false);
                  }}
                  disabled={isAddingReaction}
                  title={`Remove reaction`}
                  style={{ minWidth: "44px", minHeight: "44px" }}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={reactionEmojiVariants}
                >
                  {reactionEmojis[viewerReaction] ?? (
                    <SmilePlus className="size-4.5" />
                  )}
                </motion.button>
              ) : (
                <motion.button
                  key="reaction-trigger"
                  className={`p-2 w-11 h-11 flex items-center justify-center rounded-full outline-none transition-all cursor-pointer hover:scale-105 hover:text-neonBlue duration-200 ${
                    showReactions || reacted ? "text-neonBlue" : "text-white"
                  }`}
                  onClick={toggleReactions}
                  disabled={isAddingReaction || !user}
                  style={{ minWidth: "44px", minHeight: "44px" }}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={reactionEmojiVariants}
                  whileHover={{ scale: 1.05 }}
                >
                  {isAddingReaction ? (
                    <div className="size-4.5 flex items-center justify-center">
                      ...
                    </div>
                  ) : (
                    <SmilePlus className="size-4.5" />
                  )}
                </motion.button>
              )}
            </AnimatePresence>
          )}
        </button>

        {/* Reactions popup */}
        {showReactions && user && (
          <motion.div
            className={`absolute bottom-full left-1/2 -translate-x-1/2 rounded-full p-2 ${
              showComments ? "pb-1" : "pb-0"
            } pl-[3px] flex z-10`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {Object.entries(reactionEmojis).map(([type, emoji]) => (
              <motion.button
                key={type}
                onClick={() => {
                  onReactionClick(type);
                  setReacted(true);
                }}
                className={`text-md cursor-pointer scale-90 hover:scale-110 duration-200`}
                disabled={isAddingReaction}
                title={type}
              >
                {emoji}
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>

      <button
        className={`${
          showComments ? "text-[var(--neon-color)]" : "text-[var(--border-100)]"
        } p-1 pt-1.5 cursor-pointer gap-[0.1rem] group flex transition-colors duration-200 outline-none`}
        onClick={onToggleComments}
      >
        <MessageSquare
          className={`size-4.5 group-hover:text-[var(--neon-color)] ${
            showComments
              ? "text-[var(--neon-color)] fill-[var(--neon-color)]"
              : "fill-none text-[var(--border-100)]"
          }`}
        />
        <span
          className={`text-sm group-hover:text-[var(--neon-color)] ${
            showComments
              ? "text-[var(--neon-color)]"
              : "text-[var(--border-100)]"
          } min-w-[1rem] text-left`}
        >
          {commentCount > 0 ? commentCount : 0}
        </span>
      </button>

      <div className="absolute right-2 top-1" ref={menuRef}>
        <button
          className="text-[var(--border-100)] pt-[0.45rem] outline-none hover:text-[var(--neon-color)] cursor-pointer transition-colors duration-200"
          onClick={handleMenuClick}
        >
          <MoreVertical className="size-4.5" />
        </button>

        {showMenu && (
          <div className="absolute top-full right-0 bg-[var(--comment-area)] rounded shadow-lg py-1 z-20 flex flex-col min-w-[100px]">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-2 py-1.5 hover:bg-[var(--placeholder-600)] transition-colors text-left"
            >
              {copied ? (
                <Check className="size-4 text-green-500" />
              ) : (
                <Share2 className="size-4" />
              )}
              <span className="text-sm">{copied ? "Copied!" : "Share"}</span>
            </button>

            {canDeletePost && postId && (
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex items-center gap-2 px-2 py-1.5 hover:bg-red-500/10 transition-colors text-left w-full text-red-500 hover:text-red-400 disabled:opacity-50"
              >
                <Trash className="size-4" />
                <span className="text-sm">
                  {isDeleting ? "Deleting..." : "Delete"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostSidebar;
