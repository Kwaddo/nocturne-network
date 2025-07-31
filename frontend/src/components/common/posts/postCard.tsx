import { AnimatePresence, motion } from "framer-motion";
import { Trash } from "lucide-react";
import PostSidebar from "./postSidebar";
import PostDisplay from "./postDisplay";
import { Post } from "@/types/entities/posts.entity";
import CommentSection from "./comments/commentSection";
import { useIsMobile } from "@/hooks/useMobile";

type PostCardProps = {
  post: Post;
  groupId?: number;
  isFocused: boolean;
  canDeletePost: boolean | null;
  showDeleteConfirm: number | null;
  setShowDeleteConfirm: (id: number | null) => void;
  onDelete: (id: number) => void;
  isDeleting: boolean;
  reactionsOpenMap: Record<number, boolean>;
  toggleReactionsForPost: (id: number) => void;
  handleReactionClick: (postId: number, type: string) => void;
  commentsOpenMap: Record<number, boolean>;
  toggleCommentsForPost: (id: number) => void;
  zIndex: number;
  setZIndex: (z: number) => void;
};

const reactionEmojis = {
  LIKE: "👍",
  LOVE: "❤️",
  HAHA: "😂",
  WOW: "😮",
  SAD: "😢",
  ANGRY: "😡",
};

const PostCard = ({
  post,
  groupId,
  isFocused,
  canDeletePost,
  showDeleteConfirm,
  setShowDeleteConfirm,
  onDelete,
  isDeleting,
  reactionsOpenMap,
  toggleReactionsForPost,
  handleReactionClick,
  commentsOpenMap,
  toggleCommentsForPost,
  zIndex,
  setZIndex,
}: PostCardProps) => {
  const isMobile = useIsMobile();
  const showComments = commentsOpenMap[post.id] || false;

  const handleToggleComments = () => {
    toggleCommentsForPost(post.id);
  };

  return (
    <div
      key={post.id}
      data-post-id={post.id}
      className="relative lg:w-[330px] md:w-[330px] w-[280px] h-[450px] transition-all flex-shrink-0 rounded-lg overflow-visible snap-center skew-card"
      style={{ scrollSnapAlign: "center" }}
    >
      {isFocused && canDeletePost && (
        <div className="absolute right-0">
          {showDeleteConfirm !== post.id ? (
            <motion.button
              initial={{ x: 0, opacity: 0.7 }}
              animate={{ x: 25, opacity: 0.7 }}
              onClick={() => setShowDeleteConfirm(post.id)}
              disabled={isDeleting}
              className="text-red-400 hover:text-red-300 outline-none cursor-pointer transition-all p-2"
              title="Delete Post"
            >
              <Trash className="size-4" />
            </motion.button>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="absolute left-full z-10 top-0 backdrop-blur-xs rounded-lg p-1 flex gap-1"
            >
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="bg-gray-600 cursor-pointer hover:bg-gray-700 text-white text-xs px-2 py-1 rounded"
              >
                Cancel
              </button>
              <button
                onClick={() => onDelete(post.id)}
                disabled={isDeleting}
                className="bg-red-600 cursor-pointer hover:bg-red-700 text-white text-xs px-2 py-1 rounded"
              >
                {isDeleting ? "..." : "Delete"}
              </button>
            </motion.div>
          )}
        </div>
      )}

      {isFocused && (
        <motion.div
          initial={{ x: 0, opacity: 0 }}
          animate={{ x: 28, opacity: 1 }}
          onAnimationComplete={() => setZIndex(20)}
          className="relative transition-all"
          style={{ zIndex }}
        >
          <PostSidebar
            reactionEmojis={reactionEmojis}
            viewerReaction={post.viewer_reaction}
            showReactions={!!reactionsOpenMap[post.id]}
            isAddingReaction={false}
            onReactionClick={(type) => handleReactionClick(post.id, type)}
            toggleReactions={() => {
              toggleReactionsForPost(post.id);
              setZIndex(20);
            }}
            commentCount={post.comment_count}
            postId={post.id}
            zIndex={zIndex}
            onToggleComments={handleToggleComments}
            showComments={showComments}
          />
        </motion.div>
      )}

      <PostDisplay {...post} />

      {isMobile ? (
        <CommentSection
          post_id={post.id}
          group_id={groupId}
          showComments={showComments}
          onOpenChange={handleToggleComments}
        />
      ) : (
        <AnimatePresence mode="wait">
          {isFocused && showComments && (
            <motion.div
              key="comment-section"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                },
              }}
              exit={{
                scale: 0.8,
                opacity: 0,
                transition: { duration: 0.2 },
              }}
              className="relative origin-bottom-center"
            >
              <CommentSection
                post_id={post.id}
                group_id={groupId}
                showComments={showComments}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default PostCard;
