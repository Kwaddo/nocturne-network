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

  const canDeletePost =
    user && (user.username === post.username || user.id === post.user_id);

  return (
    <div className="w-full rounded-md p-4 duration-300 h-full flex flex-col justify-between">
      <PostHeader
        username={post.username}
        createdAt={post.created_at}
        commentCount={post.comment_count}
      />

      <div className="flex h-full justify-between">
        <PostContent content={post.content} media={post.media} />

        <PostSidebar
          categories={validCategories}
          reactions={activeReactions}
          reactionEmojis={reactionEmojis}
          showReactions={showReactions}
          isAddingReaction={isAddingReaction}
          onReactionClick={handleReaction}
          toggleReactions={() => setShowReactions(!showReactions)}
          canDeletePost={canDeletePost}
          postId={post.id}
        />
      </div>
    </div>
  );
};

export default PostDisplay;
