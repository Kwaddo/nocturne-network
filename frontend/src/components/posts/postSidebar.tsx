import { useAuth } from "@/contexts/AuthContext";
import { usePosts } from "@/hooks/usePosts";
import { useState } from "react";

type PostSidebarProps = {
  categories: string[];
  reactions: [string, number][];
  reactionEmojis: Record<string, string>;
  showReactions: boolean;
  isAddingReaction: boolean;
  onReactionClick: (type: string) => void;
  toggleReactions: () => void;
  canDeletePost: boolean | null;
  postId?: number;
};

function PostSidebar({
  categories,
  reactions,
  reactionEmojis,
  showReactions,
  isAddingReaction,
  onReactionClick,
  toggleReactions,
  canDeletePost,
  postId,
}: PostSidebarProps) {
  const { user } = useAuth();
  const { deletePost, isDeletingPost } = usePosts();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const hasContent = categories.length > 0 || reactions.length > 0;

  const handleDelete = () => {
    if (!postId) return;
    deletePost(postId);
    setShowDeleteConfirm(false);
  };

  return (
    <div
      className={`mt-4 flex flex-col ${
        hasContent ? "justify-between" : "justify-end"
      }`}
    >
      {hasContent && (
        <div className="flex space-x-2">
          {categories.map((category, index) => (
            <span
              key={index}
              className="text-s text-[#BFBFBF] px-2 py-1 rounded-full"
            >
              {category.toUpperCase()}
            </span>
          ))}

          {reactions.map(([reaction, count], index) => (
            <span
              key={index}
              className="text-s text-[#BFBFBF] px-2 py-1 rounded-full flex items-center gap-1"
            >
              <span>{reactionEmojis[reaction.toUpperCase()] || "🤔"}</span>
              <span>{count}</span>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-col items-end space-x-2 relative">
        <div className="relative">
          <button
            className="text-[#BFBFBF] hover:text-white py-1 rounded transition-colors duration-200 min-w-[60px]"
            onClick={toggleReactions}
            disabled={isAddingReaction || !user}
          >
            {isAddingReaction ? "..." : "Like"}
          </button>

          {showReactions && user && (
            <div className="absolute bottom-full mb-2 left-0 bg-[#2F2F2F] rounded-lg p-2 shadow-lg flex space-x-2 z-10 border border-gray-600">
              {Object.entries(reactionEmojis).map(([type, emoji]) => (
                <button
                  key={type}
                  onClick={() => onReactionClick(type)}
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
                  onClick={handleDelete}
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
  );
}

export default PostSidebar;
