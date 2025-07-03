import { Post } from "@/types/entities/posts.entity";
import { formatTimestamp } from "@/lib/date";
import { useAuth } from "@/contexts/AuthContext";
import { usePosts } from "@/hooks/usePosts";
import { useState } from "react";

interface PostDisplayProps extends Post {
  onDeletePost: (postId: number) => void;
  isDeletingPost: boolean;
}

const PostDisplay = ({
  onDeletePost,
  isDeletingPost,
  ...post
}: PostDisplayProps) => {
  const { user } = useAuth();
  const { addReaction, isAddingReaction } = usePosts();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const reactionEmojis: Record<string, string> = {
    LIKE: "👍",
    LOVE: "❤️",
    HAHA: "😂",
    WOW: "😮",
    SAD: "😢",
    ANGRY: "😡",
  };
  const backendUrl = "http://localhost:8080";

  const validCategories = (post.categories || []).filter(
    (category) => category && category.trim() !== ""
  );
  const activeReactions = Object.entries(post.reactions || {}).filter(
    ([, count]) => count > 0
  );
  const hasContent = validCategories.length > 0 || activeReactions.length > 0;

  const isVideo = (mediaUrl: string) => {
    if (!mediaUrl) return false;
    const videoExtensions = [".mp4", ".mov", ".avi", ".webm", ".mkv", ".flv"];
    const extension = mediaUrl.toLowerCase().split(".").pop();
    return extension && videoExtensions.includes(`.${extension}`);
  };

  const renderMedia = () => {
    if (!post.media) return null;

    const mediaUrl = backendUrl + post.media;

    if (isVideo(post.media)) {
      return (
        <video
          src={mediaUrl}
          controls
          className="rounded-md mb-2 w-full"
          preload="metadata"
          onError={(e) => {
            console.error("Video failed to load:", mediaUrl);
            e.currentTarget.style.display = "none";
          }}
        >
          Your browser does not support the video tag.
        </video>
      );
    } else {
      return (
        <img
          src={mediaUrl}
          alt="Post media"
          className="rounded-md mb-2 w-full"
          onError={(e) => {
            console.error("Image failed to load:", mediaUrl);
            e.currentTarget.style.display = "none";
          }}
        />
      );
    }
  };

  const handleDeletePost = () => {
    if (post.id) {
      onDeletePost(post.id);
      setShowDeleteConfirm(false);
    }
  };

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

  if (!post) {
    return (
      <div className="w-full bg-[#00527A] rounded-md p-4 h-full flex items-center justify-center">
        <span className="text-[#BFBFBF]">Post not available</span>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#00527A] rounded-md p-4 transform hover:scale-102 transition-transform duration-300 h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-[#BFBFBF] font-bold">
          {post.username || "Unknown User"}
        </h3>
        <div className="flex items-center space-x-2">
          <div className="flex flex-col items-end space-y-1">
            <span className="text-sm text-[#BFBFBF]/70">
              {post.created_at
                ? formatTimestamp(post.created_at)
                : "Unknown date"}
            </span>
            {(post.comment_count || 0) > 0 && (
              <span className="text-sm text-[#BFBFBF]/70">
                Comments: {post.comment_count}
              </span>
            )}
          </div>
          {canDeletePost && (
            <div className="relative">
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded transition-colors"
                  disabled={isDeletingPost}
                >
                  🗑️
                </button>
              ) : (
                <div className="flex space-x-1">
                  <button
                    onClick={handleDeletePost}
                    disabled={isDeletingPost}
                    className="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    {isDeletingPost ? "..." : "Yes"}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeletingPost}
                    className="bg-gray-600 hover:bg-gray-700 text-white text-xs px-2 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    No
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {renderMedia()}

      <p className="text-white text-xl">
        {post.content || "No content available"}
      </p>

      <div
        className={`mt-4 flex ${
          hasContent ? "justify-between" : "justify-end"
        } space-x-3`}
      >
        {hasContent && (
          <div className="flex space-x-2 flex-wrap">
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

        <div className="flex relative">
          <div className="relative">
            <button
              className="text-[#BFBFBF] hover:text-white py-1 rounded transition-colors duration-200 min-w-[60px]"
              onClick={() => setShowReactions(!showReactions)}
              disabled={isAddingReaction || !user}
            >
              {isAddingReaction ? "..." : "Like"}
            </button>

            {showReactions && user && (
              <div className="absolute bottom-full mb-2 left-0 bg-[#2F2F2F] rounded-lg p-2 shadow-lg flex space-x-2 z-10 border border-gray-600">
                {Object.entries(reactionEmojis).map(([type, emoji]) => (
                  <button
                    key={type}
                    onClick={() => handleReaction(type)}
                    className="text-xl hover:scale-125 transition-transform duration-200 p-1 rounded hover:bg-gray-600"
                    disabled={isAddingReaction}
                    title={type}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="text-[#BFBFBF] hover:text-white py-1 rounded transition-colors duration-200 min-w-[60px]">
            Comment
          </button>
          <button className="text-[#BFBFBF] hover:text-white px-3 py-1 rounded transition-colors duration-200 min-w-[60px]">
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostDisplay;
