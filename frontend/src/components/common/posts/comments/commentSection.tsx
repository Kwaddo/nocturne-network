import { useRef, useState, useEffect, ChangeEvent } from "react";
import { usePosts } from "@/hooks/usePosts";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { useAuth } from "@/contexts/AuthContext";
import CommentList from "./commentList";
import CommentInput from "./commentInput";
import MediaPreview from "./mediaPreview";
import { useIsMobile } from "@/hooks/useMobile";
import { Drawer, DrawerContent } from "@/components/ui/drawer";

type CommentSectionProps = {
  post_id: number;
  group_id?: number;
  showComments: boolean;
  onOpenChange?: (open: boolean) => void;
};

const CommentSection = ({
  post_id,
  group_id,
  showComments,
  onOpenChange
}: CommentSectionProps) => {
  const { user } = useAuth();
  const backend_url = "https://localhost:8080";
  const isMobile = useIsMobile();

  const groupPostsHooks = useGroupPosts(group_id);
  const postsHooks = usePosts();

  const postHooks = group_id ? groupPostsHooks : postsHooks;
  const useGetComments = postHooks.useGetComments;
  const createComment = postHooks.createComment;
  const addReaction = postHooks.addReaction;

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

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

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

  const renderContent = () => (
    <div className="flex flex-col text-xs justify-between h-full mt-2">
      <CommentList
        comments={comments}
        isLoading={isLoading}
        isError={isError}
        backend_url={backend_url}
        addReaction={addReaction}
        group_id={group_id}
        post_id={post_id}
        user={user}
        bottomRef={bottomRef}
      />
      <MediaPreview previewUrl={previewUrl} clearMedia={clearMedia} />
      <CommentInput
        commentText={commentText}
        setCommentText={setCommentText}
        commentMedia={commentMedia}
        handleMediaChange={handleMediaChange}
        inputRef={inputRef}
        handleCommentSubmit={handleCommentSubmit}
      />
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={showComments} onOpenChange={onOpenChange}>
          <DrawerContent className="h-[60vh] max-h-[90vh]">
          <div className="absolute inset-1 flex flex-col">
            <div className="mx-auto mt-2 h-1 w-1/3 rounded-full bg-[var(--text)]" />
            <div className="flex flex-col flex-1 overflow-hidden ml-3 pt-2 text-center">
              {renderContent()}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div className="absolute z-9 text-center -translate-y-[100%] h-80 w-full bg-[var(--comment-area)]/50 border-t border-[var(--neon-border)] rounded-xl rounded-t-4xl p-2">
      {renderContent()}
    </div>
  );
};

export default CommentSection;