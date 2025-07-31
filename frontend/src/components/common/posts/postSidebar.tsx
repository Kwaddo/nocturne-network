import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { MessageSquare, Share2, SmilePlus } from "lucide-react";
import { useState } from "react";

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
};

const PostSidebar = ({
  reactionEmojis,
  viewerReaction,
  showReactions,
  isAddingReaction,
  onReactionClick,
  toggleReactions,
  commentCount,
  zIndex = -1,
  onToggleComments,
  showComments,
  postId,
}: PostSidebarProps) => {
  const { user } = useAuth();
  const [reacted, setReacted] = useState(false);
  const [copied, setCopied] = useState(false);

  const wrapperVariants = {
    hidden: { x: 5, opacity: 0 },
    visible: {
      x: 1,
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.05,
      },
    },
  };

  const emojiVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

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
      setTimeout(() => setCopied(false), 1200);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <div
      className="absolute mt-75 -right-1 flex flex-col items-center gap-2"
      style={{ zIndex }}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ minHeight: "44px", minWidth: "44px" }}
      >
        <AnimatePresence mode="wait">
          {user && viewerReaction ? (
            <motion.button
              key={viewerReaction}
              className="p-2 w-11 h-11 flex items-center justify-center rounded-full outline-none transition-all cursor-pointer text-neonBlue duration-200 hover:scale-125"
              onClick={() => {
                onReactionClick(viewerReaction);
                setReacted(false);
              }}
              disabled={isAddingReaction}
              title={`Remove ${viewerReaction} reaction`}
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
        {/* Reactions popup */}
        {showReactions && user && (
          <motion.div
            className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-full p-2 pl-[3px] flex flex-col"
            variants={wrapperVariants}
            initial="hidden"
            animate="visible"
            style={{ zIndex: 999 }}
          >
            {Object.entries(reactionEmojis).map(([type, emoji]) => (
              <motion.button
                key={type}
                variants={emojiVariants}
                onClick={() => {
                  onReactionClick(type);
                  setReacted(true);
                }}
                className="text-md cursor-pointer scale-90 hover:scale-110 duration-200"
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
          showComments ? "text-neonBlue" : "text-white"
        } p-2 hover:text-neonBlue cursor-pointer transition-colors duration-200 outline-none`}
        onClick={onToggleComments}
      >
        <MessageSquare
          className={`size-4.5 ${showComments ? "fill-neonBlue" : "fill-none"}`}
        />
        <span className="text-sm">{commentCount > 0 ? commentCount : 0}</span>
      </button>

      <button
        className="p-2 text-white outline-none hover:text-neonBlue cursor-pointer transition-colors duration-200 relative"
        onClick={handleShare}
        type="button"
      >
        <Share2 className="size-4.5" />
        {copied && (
          <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 text-xs bg-black text-white px-2 py-1 rounded shadow-lg z-20">
            Copied!
          </span>
        )}
      </button>
    </div>
  );
};

export default PostSidebar;
