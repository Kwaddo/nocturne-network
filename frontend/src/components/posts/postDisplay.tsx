import { Post } from "@/types/entities/posts.entity";
import PostHeader from "./postHeader";
import PostContent from "./postContent";

const PostDisplay = (post: Post) => {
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
  const activeReactions = Object.entries(post.reactions || {}).filter(
    ([, count]) => count > 0
  );

  if (!post) {
    return (
      <div className="w-full bg-[#00527A] rounded-md p-4 h-full flex items-center justify-center">
        <span className="text-[#BFBFBF]">Post not available</span>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-full max-w-[360px] w-full border border-white/3 rounded-xl shadow-lg p-1 bg-gradient-to-b from-[#001F2D] to-[#000F1A]">
      <PostHeader
        username={post.username}
        avatar={post.avatar}
        createdAt={post.created_at}
        commentCount={post.comment_count}
        categories={validCategories}
      />

      <PostContent
        content={post.content}
        media={post.media}
        reactions={activeReactions}
        reactionEmojis={reactionEmojis}
      />
    </div>
  );
};

export default PostDisplay;
