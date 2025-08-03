import { AnimatePresence, motion } from "framer-motion";
import PostSidebar from "./postSidebar";
import PostDisplay from "./postDisplay";
import { Post } from "@/types/entities/posts.entity";
import CommentSection from "./comments/commentSection";
import { useIsMobile } from "@/hooks/useMobile";

type PostCardProps = {
  post: Post;
  currentPage: number;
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
  currentPage,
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
      {isFocused && (
        <div className="absolute right-[-.5rem] z-10 h-full top-101">
          <PostSidebar
            reactionEmojis={reactionEmojis}
            currentPage={currentPage}
            viewerReaction={post.viewer_reaction}
            showReactions={!!reactionsOpenMap[post.id]}
            isAddingReaction={false}
            onReactionClick={(type) => handleReactionClick(post.id, type)}
            toggleReactions={() => toggleReactionsForPost(post.id)}
            commentCount={post.comment_count}
            postId={post.id}
            zIndex={zIndex}
            onToggleComments={handleToggleComments}
            showComments={showComments}
            canDeletePost={canDeletePost}
            showDeleteConfirm={showDeleteConfirm}
            setShowDeleteConfirm={setShowDeleteConfirm}
            onDelete={onDelete}
            isDeleting={isDeleting}
          />
        </div>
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
