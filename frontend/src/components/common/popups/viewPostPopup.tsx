import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Post } from "@/types/entities/posts.entity";
import PostDisplay from "../posts/postDisplay";
import CommentSection from "../posts/comments/commentSection";
import { useIsMobile } from "@/hooks/useMobile";

interface ViewPostPopupProps {
  isOpen: boolean;
  onClose: () => void;
  post: Post;
  reactionType?: string;
}

const ViewPostPopup = ({
  isOpen,
  onClose,
  post,
  reactionType,
}: ViewPostPopupProps) => {
  const [mounted, setMounted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  const handleToggleComments = () => {
    setShowComments(!showComments);
  };

  if (!mounted) return null;

  const modalContent = (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 25,
              duration: 0.4,
            }}
            className="relative z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative lg:w-[330px] md:w-[330px] w-[280px] h-[450px] transition-all flex-shrink-0 rounded-lg overflow-visible">
              <PostDisplay
                {...post}
                isInProfile={false}
                reaction_type={reactionType}
              />

              {isMobile ? (
                <CommentSection
                  post_id={post.id}
                  showComments={showComments}
                  onOpenChange={handleToggleComments}
                />
              ) : (
                <AnimatePresence mode="wait">
                  {showComments && (
                    <motion.div
                      key="comment-section"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{
                        scale: 1,
                        opacity: 1,
                        transition: {
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                        },
                      }}
                      exit={{
                        scale: 0.8,
                        opacity: 0,
                        transition: { duration: 0.2 },
                      }}
                      className="relative origin-bottom-center"
                    >
                      <CommentSection
                        post_id={post.id}
                        showComments={showComments}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
};

export default ViewPostPopup;
