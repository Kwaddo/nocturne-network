import { Post } from "@/types/entities/posts.entity";
import PostHeader from "./postHeader";
import PostContent from "./postContent";

type PostDisplayProps = Post & {
  isInProfile?: boolean;
  reaction_type?: string;
};

const PostDisplay = ({
  isInProfile,
  reaction_type,
  ...post
}: PostDisplayProps) => {
  console.log("PostDisplay props:", { isInProfile, ...post });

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

  const inReacted = reaction_type ? true : false;

  return (
    <div
      className={`relative flex flex-col ${
        !isInProfile ? "max-w-[360px] w-full h-full" : "w-[158px] h-48"
      } border border-white/3 rounded-xl shadow-lg p-1 bg-gradient-to-b from-[#001F2D] to-[#000F1A]`}
    >
      <PostHeader
        username={post.username}
        avatar={post.avatar}
        createdAt={post.created_at}
        categories={validCategories}
        isInProfile={isInProfile}
        inReacted={inReacted}
      />

      <PostContent
        content={post.content}
        media={post.media}
        reactions={activeReactions}
        reactionEmojis={reactionEmojis}
        isInProfile={isInProfile}
        reactionType={reaction_type}
      />
    </div>
  );
};

export default PostDisplay;
