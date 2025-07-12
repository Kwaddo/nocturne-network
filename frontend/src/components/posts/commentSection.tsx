import { useRef, useState, useEffect, ChangeEvent } from "react";
import { SendHorizontal, Image as ImageIcon, X } from "lucide-react";
import { usePosts } from "@/hooks/usePosts";

type CommentSectionProps = {
  post_id: number;
};

const CommentSection = ({ post_id }: CommentSectionProps) => {
  const { useGetComments, createComment } = usePosts();
  const { comments: commentsData, isLoading, isError } = useGetComments(post_id);
  const backend_url = "http://localhost:8080";

  const comments = Array.isArray(commentsData) && Array.isArray(commentsData[0])
    ? commentsData[0]
    : [];

  const [commentText, setCommentText] = useState("");
  const [commentMedia, setCommentMedia] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageJustSubmitted, setImageJustSubmitted] = useState(false);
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

  return (
    <div className="absolute z-9 text-center -translate-y-[100%] h-80 w-full bg-black/50 border-t border-neonBlueBorder rounded-xl rounded-t-4xl p-2">
      <div className="flex flex-col text-xs justify-between h-full mt-2">
        <div className="scrollBar-Style2 overflow-y-auto pr-2">
          {comments.length > 0 ? (
            [...comments].reverse().map((comment) => (
              <div
                key={comment.id}
                className="text-white p-2 flex rounded-lg mb-2 hover:bg-white/10 transition-all"
              >
                <div className="size-8 shrink-0">
                  {comment.avatar && (
                    <img src={`${backend_url}${comment.avatar}`} alt="avatar" className="rounded-full" />
                  )}
                </div>
                <div className="flex flex-col text-start ml-2 w-0 flex-1">
                  <strong className="truncate">{comment.username}</strong>
                  <p className="break-words whitespace-pre-wrap text-white text-left max-w-full">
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
