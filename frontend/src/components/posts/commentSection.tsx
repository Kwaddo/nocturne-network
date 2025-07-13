import { useRef, useState, useEffect, ChangeEvent } from "react";
import { SendHorizontal, Image as ImageIcon, X, Heart } from "lucide-react";
import { usePosts } from "@/hooks/usePosts";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

type CommentSectionProps = {
  post_id: number;
};

const CommentSection = ({ post_id }: CommentSectionProps) => {
  const { useGetComments, createComment, addReaction } = usePosts();
  const { comments: commentsData, isLoading, isError } = useGetComments(post_id);
  const { user } = useAuth();
  const backend_url = "http://localhost:8080";

  const comments = Array.isArray(commentsData) && Array.isArray(commentsData[0])
    ? commentsData[0]
    : [];

  const [commentText, setCommentText] = useState("");
  const [commentMedia, setCommentMedia] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageJustSubmitted, setImageJustSubmitted] = useState(false);
  const [activeReactionCommentId, setActiveReactionCommentId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (smooth = true) => {
    bottomRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
      block: "end",
    });
  };

  useEffect(() => {
    scrollToBottom(false);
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
    if (!commentText.trim() && !commentMedia) return;

    const formData = new FormData();
    formData.append("post_id", post_id.toString());
    formData.append("content", commentText);
    if (commentMedia) formData.append("media", commentMedia);

    await createComment(formData);
    setCommentText("");
    clearMedia();
    setImageJustSubmitted(true);
  };

  const wrapperVariants = {
    hidden: { x: 5, opacity: 0 },
    visible: {
      x: 1,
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
  return (
    <div className="absolute z-9 text-center -translate-y-[100%] h-80 w-full bg-black/90 border-t border-neonBlueBorder rounded-xl rounded-t-4xl p-2">
      <div className="flex flex-col text-xs justify-between h-full mt-2">
        <div className="scrollBar-Style2 overflow-y-auto overflow-x-hidden pr-2">
          {comments.length > 0 ? (
            [...comments].reverse().map((comment) => (
              <div
                key={comment.id}
                className="relative group text-white p-2 ml-2 flex rounded-lg mb-1 hover:bg-white/10 transition-all"
              >
                <div className="size-8 shrink-0">
                  {comment.avatar && (
                    <img src={`${backend_url}${comment.avatar}`} alt="avatar" className="rounded-full" />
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

                {comment.reactions && (
                  <div className="absolute flex gap-3 justify-center w-full bottom-[-8%] text-shadow-gray-500 text-shadow-md/40 cursor-default text-white text-sm font-semibold">
                    {Object.entries(comment.reactions)
                      .filter(([, count]) => Number(count) > 0)
                      .map(([reaction, count]) => {
                        const upperReaction = reaction.toUpperCase() as keyof typeof reactionEmojis;
                        const emoji = reactionEmojis[upperReaction] || "❓";
                        const rotateDeg = emojiRotations[upperReaction] ?? 0;

                        return (
                          <div key={reaction} className="flex items-center gap-1 bg-white/10 rounded px-2 py-1">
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

                {/* Heart and emoji popup */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveReactionCommentId(
                        activeReactionCommentId === comment.id ? null : comment.id
                      )
                    }
                    className="absolute cursor-pointer top-1/2 left-0 translate-x-[-85%] -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    disabled={!user}
                  >
                    <Heart className="size-4.5 hover:fill-neonBlue hover:text-neonBlue transition-all" />
                  </button>

                  {activeReactionCommentId === comment.id && user && (
                    <motion.div
                      key={`reactions-${comment.id}`}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-full p-2 flex flex-col bg-black/90 shadow-md z-50"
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
                                id: comment.id,
                                type: 'comment',
                                reaction: type,
                                post_id: post_id
                              });
                              setActiveReactionCommentId(null);
                            } catch (error) {
                              console.error("Failed to react to comment:", error);
                            }
                          }}
                          className="text-md cursor-pointer scale-90 hover:scale-110 duration-200"
                          title={type}
                        >
                          {emoji}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </div>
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
              className="text-white hover:text-neonBlue transition-colors cursor-pointer p-1"
            >
              <SendHorizontal className="w-4.5 h-4.5 rotate-340" />
            </button>

            <label
              className={`cursor-pointer transition-colors ${commentMedia ? "text-neonBlue" : "text-white hover:text-neonBlue"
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
              />
            </label>
          </div>

          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            type="text"
            placeholder="Add a comment..."
            className="w-[74.5%] p-2 bg-transparent border-b h-10 border-neonBlue focus:outline-none text-white"
          />
        </form>
      </div>
    </div>
  );
};

export default CommentSection;
