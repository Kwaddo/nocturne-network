import { useState, useRef, useEffect } from "react";
import { SmilePlus } from "lucide-react";
import { motion } from "framer-motion";
import { ReactionRequest } from "@/types/dto/posts.dto";
import { GroupReactionRequest } from "@/types/dto/group.dto";
import { User } from "@/types/entities/auth.entity";
import { Comment } from "@/types/entities/posts.entity";
import { useIsMobile } from "@/hooks/useMobile";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

type CommentListProps = {
  comments: Comment[];
  isLoading: boolean;
  isError: boolean;
  backend_url: string;
  addReaction:
    | ((reactionData: ReactionRequest) => void)
    | ((reactionData: GroupReactionRequest) => void);
  group_id?: number;
  post_id: number;
  user: User | null;
  bottomRef: React.RefObject<HTMLDivElement | null>;
};

const reactionEmojis = {
  LIKE: "👍",
  LOVE: "❤️",
  HAHA: "😂",
  WOW: "😮",
  SAD: "😢",
  ANGRY: "😡",
};

const emojiRotations: Record<string, number> = {
  LIKE: -25,
  LOVE: 0,
  HAHA: 25,
  WOW: 15,
  SAD: -8,
  ANGRY: 0,
};

const wrapperVariants = {
  hidden: { opacity: 0 },
  visible: {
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

const CommentList = ({
  comments,
  isLoading,
  isError,
  backend_url,
  addReaction,
  group_id,
  post_id,
  user,
  bottomRef,
}: CommentListProps) => {
  const [activeReactionCommentId, setActiveReactionCommentId] = useState<
    number | null
  >(null);
  const [hoveredCommentId, setHoveredCommentId] = useState<number | null>(null);
  const reactionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMobile = useIsMobile();
  const { handleApiError, toApiError } = useApiErrorHandler();

  const handleReactionButtonClick = (commentId: number) => {
    setActiveReactionCommentId(
      activeReactionCommentId === commentId ? null : commentId
    );
  };

  const handleCommentMouseEnter = (commentId: number) => {
    setHoveredCommentId(commentId);
    if (reactionTimeoutRef.current) {
      clearTimeout(reactionTimeoutRef.current);
    }
  };

  const handleCommentMouseLeave = () => {
    reactionTimeoutRef.current = setTimeout(() => {
      if (hoveredCommentId !== activeReactionCommentId) {
        setActiveReactionCommentId(null);
      }
      setHoveredCommentId(null);
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (reactionTimeoutRef.current) {
        clearTimeout(reactionTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="scrollBar-Style2 overflow-y-auto overflow-x-hidden pr-2">
      {comments.length > 0 ? (
        [...comments].reverse().map((comment, idx) => (
          <div
            key={comment.id}
            className={`relative group text-white p-2 ml-2 flex rounded-lg mb-3 hover:bg-white/10 transition-all
        ${idx === 0 ? "mt-6" : ""}`}
            onMouseEnter={() => handleCommentMouseEnter(comment.id)}
            onMouseLeave={handleCommentMouseLeave}
          >
            {/* Reactions (top of comment) */}
            {comment.reactions && (
              <div className="absolute flex gap-3 justify-center w-full top-[-8px] text-shadow-gray-500 text-shadow-md/40 cursor-default text-white text-xs font-semibold">
                {Object.entries(comment.reactions)
                  .filter(([, count]) => Number(count) > 0)
                  .map(([reaction, count]) => {
                    const upperReaction =
                      reaction.toUpperCase() as keyof typeof reactionEmojis;
                    const emoji = reactionEmojis[upperReaction] || "❓";
                    const rotateDeg = emojiRotations[upperReaction] ?? 0;

                    return (
                      <div
                        key={reaction}
                        className="flex items-center gap-1 rounded px-2 py-1"
                      >
                        <span
                          style={{
                            display: "inline-block",
                            transform: `rotate(${rotateDeg}deg)`,
                          }}
                        >
                          {emoji}
                        </span>
                        <span>{String(count)}</span>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Avatar + Content */}
            <div className="size-8 shrink-0 flex items-center justify-center rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A]">
              {comment.avatar ? (
                <img
                  src={`${backend_url}${comment.avatar}`}
                  alt="avatar"
                  className="rounded-full w-8 h-8 object-cover"
                />
              ) : (
                <span className="text-white font-semibold text-lg">
                  {comment.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex flex-col text-start ml-2 w-0 flex-1">
              <strong className="truncate">{comment.username}</strong>
              <p className="break-words whitespace-pre-wrap text-white text-left max-w-[90%]">
                {comment.content}
              </p>
              {comment.media && (
                <img
                  src={`${backend_url}${comment.media}`}
                  alt="comment media"
                  className="mt-2 rounded max-w-[150px] max-h-[150px] object-contain"
                />
              )}
            </div>

            {/* Reaction Button – Fixed Top-Right */}
            <button
              type="button"
              onClick={() => handleReactionButtonClick(comment.id)}
              className={`absolute right-3 top-4 z-20 cursor-pointer ${
                isMobile ? "opacity-100" : "opacity-0"
              } group-hover:opacity-100 transition-opacity ${
                activeReactionCommentId === comment.id
                  ? "text-[var(--neon-color)]"
                  : ""
              }`}
              disabled={!user}
            >
              <SmilePlus className="size-4.5 hover:text-[var(--neon-color)] transition-all" />
            </button>

            {/* Horizontal Emoji Picker */}
            {activeReactionCommentId === comment.id && user && (
              <motion.div
                key={`reactions-${comment.id}`}
                className="absolute top-2 right-10 p-2 rounded-2xl bg-black flex flex-row gap-1 z-50"
                variants={wrapperVariants}
                initial="hidden"
                animate="visible"
              >
                {Object.entries(reactionEmojis).map(([type, emoji]) => (
                  <motion.button
                    key={type}
                    variants={emojiVariants}
                    onClick={async () => {
                      try {
                        await addReaction({
                          group_id: group_id ?? 0,
                          id: comment.id,
                          type: "comment",
                          reaction: type,
                          post_id,
                        });
                        setActiveReactionCommentId(null);
                      } catch (error) {
                        handleApiError(toApiError(error));
                        console.error("Failed to react to comment:", error);
                      }
                    }}
                    className="text-md cursor-pointer scale-90 hover:scale-110 duration-200 bg-transparent"
                    title={type}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </div>
        ))
      ) : isLoading ? (
        <div className="text-[var(--text)] p-2">Loading comments...</div>
      ) : isError ? (
        <div className="text-[var(--text)] p-2">Error loading comments</div>
      ) : (
        <div className="text-[var(--text)] p-2">No comments yet</div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default CommentList;
