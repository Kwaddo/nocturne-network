import { Post } from "@/types/entities/posts.entity";
import { formatTimestamp } from "@/lib/date";

const PostDisplay = (post: Post) => {
  const reactionEmojis: Record<string, string> = {
    LIKE: "👍",
    LOVE: "❤️",
    HAHA: "😂",
    WOW: "😮",
    SAD: "😢",
    ANGRY: "😡",
  };
  const backendUrl = "http://localhost:8080";

  const validCategories = post.categories.filter(
    (category) => category.trim() !== ""
  );
  const activeReactions = Object.entries(post.reactions).filter(
    ([, count]) => count > 0
  );
  const hasContent = validCategories.length > 0 || activeReactions.length > 0;

  // const updatedPath = post.media.replace(
  //   /^\.\/internal/,
  //   "../../backend/internal"
  // );
  // console.log(updatedPath);

  return (
    <div className="w-full bg-[#00527A] rounded-md p-4 transform hover:scale-105 transition-transform duration-300 h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-[#BFBFBF] font-bold">{post.username}</h3>
        <div className="flex flex-col items-end space-y-1">
          <span className="text-sm text-[#BFBFBF]/70">
            {formatTimestamp(post.created_at)}
          </span>
          {post.comment_count > 0 && (
            <span className="text-sm text-[#BFBFBF]/70">
              Comments: {post.comment_count}
            </span>
          )}
        </div>
      </div>
      <img
        src={backendUrl + post.media}
        alt="Post media"
        className="rounded-md mb-2"
      />

      <p className="text-white text-xl">{post.content}</p>

      <div
        className={`mt-4 flex ${
          hasContent ? "justify-between" : "justify-end"
        } space-x-3`}
      >
        {hasContent && (
          <div className="flex space-x-2">
            {validCategories.map((category, index) => (
              <span
                key={index}
                className="text-s text-[#BFBFBF] bg-[#00415A] px-2 py-1 rounded-full"
              >
                {category.toUpperCase()}
              </span>
            ))}

            {activeReactions.map(([reaction, count], index) => (
              <span
                key={index}
                className="text-s text-[#BFBFBF] bg-[#00415A] px-2 py-1 rounded-full flex items-center gap-1"
              >
                <span>{reactionEmojis[reaction.toUpperCase()] || "🤔"}</span>
                <span>{count}</span>
              </span>
            ))}
          </div>
        )}

        <div className="gap-2 flex">
          <button className="text-[#BFBFBF] hover:text-white">Like</button>
          <button className="text-[#BFBFBF] hover:text-white">Comment</button>
          <button className="text-[#BFBFBF] hover:text-white">Share</button>
        </div>
      </div>
    </div>
  );
};

export default PostDisplay;
