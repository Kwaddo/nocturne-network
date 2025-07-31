import { SendHorizontal, Image as ImageIcon } from "lucide-react";
import React from "react";
import { useIsMobile } from "@/hooks/useMobile";

type CommentInputProps = {
  commentText: string;
  setCommentText: (text: string) => void;
  commentMedia: File | undefined;
  handleMediaChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  handleCommentSubmit: () => void;
};

const CommentInput = ({
  commentText,
  setCommentText,
  commentMedia,
  handleMediaChange,
  inputRef,
  handleCommentSubmit,
}: CommentInputProps) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleCommentSubmit();
      }}
      className={`flex items-center ${useIsMobile() ? '' : 'w-[62%]'} gap-2 mb-[0.4rem]`}
    >
      <div className="flex items-center space-x-2">
        <button
          type="submit"
          aria-label="Submit comment"
          className={`text-white hover:text-[var(--neon-color)] transition-colors cursor-pointer p-1 ${(!commentText.trim() && !commentMedia) ||
              (commentText.trim() && commentMedia)
              ? "opacity-50 pointer-events-none"
              : ""
            }`}
        >
          <SendHorizontal className="w-4.5 h-4.5 rotate-340" />
        </button>

        <label
          className={`cursor-pointer transition-colors ${commentMedia
              ? "text-[var(--neon-color)]"
              : commentText
                ? "text-[var(--text)] pointer-events-none"
                : "text-white hover:text-[var(--neon-color)]"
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
        maxLength={500}
        placeholder="Add a comment..."
        disabled={!!commentMedia}
        className="w-[74.5%] p-2 bg-transparent border-b h-10 border-[var(--neon-color)] focus:outline-none text-white disabled:opacity-40 disabled:cursor-not-allowed"
      />
    </form>
  )
}

export default CommentInput;
