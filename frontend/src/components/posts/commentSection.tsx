import { useRef, useState, useEffect, ChangeEvent } from "react";
import { SendHorizontal, Image as ImageIcon, X, SmilePlus } from "lucide-react";
import { motion } from "framer-motion";
import { usePosts } from "@/hooks/usePosts";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { useAuth } from "@/contexts/AuthContext";

type CommentSectionProps = {
  post_id: number;
  group_id?: number;
};

const CommentSection = ({ post_id, group_id }: CommentSectionProps) => {
  const { user } = useAuth();
  const backend_url = "http://localhost:8080";

  const groupPostsHooks = useGroupPosts(group_id);
  const postsHooks = usePosts();

  const postHooks = group_id ? groupPostsHooks : postsHooks;
  const useGetComments = postHooks.useGetComments;
  const createComment = postHooks.createComment;
  const addReaction = postHooks.addReaction;

  console.log(
    "CommentSection rendered for post_id:",
    post_id,
    "group_id:",
    group_id
  );

  const {
    comments: commentsData,
    isLoading,
    isError,
  } = useGetComments(post_id);
  const comments =
    Array.isArray(commentsData) && Array.isArray(commentsData[0])
      ? commentsData[0]
      : [];

  const [commentText, setCommentText] = useState("");
  const [commentMedia, setCommentMedia] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageJustSubmitted, setImageJustSubmitted] = useState(false);
  const [activeReactionCommentId, setActiveReactionCommentId] = useState<
    number | null
  >(null);
  const [hoveredCommentId, setHoveredCommentId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const reactionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = (smooth = true) => {
    bottomRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
      block: "end",
    });
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      scrollToBottom(false);
    }, 0);
    return () => clearTimeout(timeout);
  }, [comments.length]);

  useEffect(() => {
    if (commentText === "" || imageJustSubmitted) {
      const timeout = setTimeout(() => {
        scrollToBottom(true);
        setImageJustSubmitted(false);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [commentText, imageJustSubmitted]);

  const handleMediaChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Only image files are allowed.");
      return;
    }

    setCommentMedia(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (inputRef.current) inputRef.current.value = "";
  };

  const clearMedia = () => {
    setCommentMedia(undefined);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleCommentSubmit = async () => {
    const isText = commentText.trim() !== "";
    const isImage = !!commentMedia;

    if ((isText && isImage) || (!isText && !isImage)) return;

    const formData = new FormData();
    formData.append("post_id", post_id.toString());
    if (group_id) formData.append("group_id", group_id.toString());
    formData.append("content", commentText);
    if (isImage) formData.append("media", commentMedia);

    await createComment(formData);
    setCommentText("");
    clearMedia();
    setImageJustSubmitted(true);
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
    <div className="absolute z-9 text-center -translate-y-[100%] h-80 w-full bg-black/90 border-t border-neonBlueBorder rounded-xl rounded-t-4xl p-2">
      <div className="flex flex-col text-xs justify-between h-full mt-2">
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
                  className={`absolute right-3 top-4 z-20 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity ${
                    activeReactionCommentId === comment.id
                      ? "text-neonBlue"
                      : ""
                  }`}
                  disabled={!user}
                >
                  <SmilePlus className="size-4.5 hover:text-neonBlue transition-all" />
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
            <div className="text-gray-400 p-2">Loading comments...</div>
          ) : isError ? (
            <div className="text-gray-400 p-2">Error loading comments</div>
          ) : (
            <div className="text-gray-400 p-2">No comments yet</div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Media Preview */}
        {previewUrl && (
          <div className="relative mt-2 mx-auto w-fit max-w-[160px]">
            <img
              src={previewUrl}
              alt="Preview"
              className="rounded-lg max-h-[150px] object-contain"
            />
            <button
              onClick={clearMedia}
              className="absolute top-0 right-0 cursor-pointer bg-black/30 rounded-full p-1 m-1 hover:bg-black/80 transition"
            >
              <X size={14} className="text-white" />
            </button>
          </div>
        )}

        {/* Comment Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCommentSubmit();
          }}
          className="flex items-center gap-2 mb-3.5"
        >
          <div className="flex items-center space-x-2">
            <button
              type="submit"
              aria-label="Submit comment"
              className={`text-white hover:text-neonBlue transition-colors cursor-pointer p-1 ${
                (!commentText.trim() && !commentMedia) ||
                (commentText.trim() && commentMedia)
                  ? "opacity-50 pointer-events-none"
                  : ""
              }`}
            >
              <SendHorizontal className="w-4.5 h-4.5 rotate-340" />
            </button>

            <label
              className={`cursor-pointer transition-colors ${
                commentMedia
                  ? "text-neonBlue"
                  : commentText
                  ? "text-gray-400 pointer-events-none"
                  : "text-white hover:text-neonBlue"
              }`}
              aria-label="Upload image"
            >
              <ImageIcon className="w-4.5 h-4.5 mt-1" />
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleMediaChange}
                className="hidden"
                disabled={!!commentText.trim()}
              />
            </label>
          </div>

          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            type="text"
            placeholder="Add a comment..."
            disabled={!!commentMedia}
            className="w-[74.5%] p-2 bg-transparent border-b h-10 border-neonBlue focus:outline-none text-white disabled:opacity-40 disabled:cursor-not-allowed"
          />
        </form>
      </div>
    </div>
  );
};

export default CommentSection;
