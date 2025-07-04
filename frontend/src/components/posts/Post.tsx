import { Post } from "@/types/entities/posts.entity";
import { useAuth } from "@/contexts/AuthContext";
import { usePosts } from "@/hooks/usePosts";
import { useState } from "react";
import PostSidebar from "./postSidebar";
import PostHeader from "./postHeader";
import PostContent from "./postContent";

const PostDisplay = (post: Post) => {
  const { user } = useAuth();
  const { addReaction, isAddingReaction } = usePosts();
  const [showReactions, setShowReactions] = useState(false);

  const reactionEmojis: Record<string, string> = {
    LIKE: "👍",
    LOVE: "❤️",
    HAHA: "😂",
    WOW: "😮",
    SAD: "😢",
    ANGRY: "😡",
  };
  const validCategories = post.categories.filter(
    (category) => category.trim() !== ""
  );
  const activeReactions = Object.entries(post.reactions).filter(
    ([, count]) => count > 0
  );

  const handleReaction = (reactionType: string) => {
    if (!user || !post.id) return;

    addReaction({
      id: post.id,
      type: "post",
      reaction: reactionType,
    });
    setShowReactions(false);
  };

  return (
    <div className="relative flex flex-col justify-between bg-gradient-to-b from-[#001F2D] to-[#000F1A] rounded-xl shadow-lg p-1 h-full max-w-[360px] w-full border border-white/3">
      <PostHeader
        username={post.username}
        createdAt={post.created_at}
        commentCount={post.comment_count}
        categories={validCategories}
      />

      <PostContent content={post.content} media={post.media} />
      <PostSidebar
        reactions={activeReactions}
        reactionEmojis={reactionEmojis}
        showReactions={showReactions}
        isAddingReaction={isAddingReaction}
        onReactionClick={handleReaction}
        toggleReactions={() => setShowReactions(!showReactions)}
        postId={post.id}
      />
    </div>
  );
};

export default PostDisplay;
