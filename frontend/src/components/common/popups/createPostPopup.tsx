import { CreatePostRequest } from "@/types/dto/posts.dto";
import { FC, ChangeEvent, MouseEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { backdropVariants, popupVariants } from "@/lib/popups";
import ContentInput from "../create-post/content";
import Categories from "../create-post/categories";
import MediaUpload from "../create-post/upload";
import { Button } from "@/components/ui/button";
import { Globe, Shield, Users } from "lucide-react";
import { createPortal } from "react-dom";

interface CreatePostPopupProps {
  isOpen: boolean;
  onSubmit: (postData: FormData) => void;
  onClose: () => void;
  groupId?: number;
}

const CreatePostPopup: FC<CreatePostPopupProps> = ({
  isOpen,
  onSubmit,
  onClose,
  groupId,
}) => {
  const [postData, setPostData] = useState<CreatePostRequest>({
    content: "",
    categories: [],
    media: undefined,
    type: "PUBLIC",
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPostData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCategoryChange = (category: string) => {
    setPostData((prev) => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  const handleMediaUpload = (file: File | undefined) => {
    setPostData((prev) => ({
      ...prev,
      media: file,
    }));
  };

  const handleSubmit = () => {
    const formData = new FormData();

    formData.append("content", postData.content);
    formData.append("type", postData.type);

    if (postData.categories.length > 0) {
      formData.append("categories", postData.categories.join(","));
    }

    if (postData.media) {
      formData.append("media", postData.media);
    }

    if (groupId) {
      formData.append("group_id", groupId.toString());
    }

    onSubmit(formData);
    onClose();
    setPostData({
      content: "",
      categories: [],
      media: undefined,
      type: "PUBLIC",
    });
    setPreviewUrl(null);
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isDisabled =
    !postData.content.trim() &&
    postData.categories.length === 0 &&
    !postData.media;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleBackdropClick}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.2)",
          }}
        >
          <motion.div
            className="bg-gradient-to-b from-[var(--from-post)] to-[var(--to-post)] w-96 p-6 rounded-lg shadow-lg relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Close (X) Button */}
            <button
              onClick={onClose}
              className="absolute top-3 cursor-pointer hover:text-red-500 right-3 text-[var(--text)] hover:scale-110 transition-all text-xl font-bold focus:outline-none"
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-3xl font-bold mb-4 text-[var(--neon-color)] text-center">
              Create a Post
            </h2>

            <ContentInput
              content={postData.content}
              onChange={handleInputChange}
            />

            <MediaUpload
              media={postData.media}
              previewUrl={previewUrl}
              onMediaUpload={handleMediaUpload}
              onPreviewUrlChange={setPreviewUrl}
            />

            <Categories
              selectedCategories={postData.categories}
              onCategoryChange={handleCategoryChange}
            />

            {/* Visibility Toggle */}
            {!groupId && (
              <div className="flex justify-center my-4">
                <button
                  onClick={() => {
                    setPostData((prev) => {
                      const nextType =
                        prev.type === "PUBLIC"
                          ? "ALMOST PRIVATE"
                          : prev.type === "ALMOST PRIVATE"
                          ? "PRIVATE"
                          : "PUBLIC";
                      return { ...prev, type: nextType };
                    });
                  }}
                  className={`flex cursor-pointer items-center gap-2 px-4 py-1.5 rounded-full transition-colors text-sm
          ${
            postData.type === "PUBLIC"
              ? "bg-[var(--text)] text-green-700"
              : postData.type === "PRIVATE"
              ? "bg-[var(--text)] text-yellow-700"
              : "bg-[var(--text)] text-red-700"
          }`}
                >
                  {postData.type === "PUBLIC" ? (
                    <>
                      <Globe className="w-4 h-4" />
                      Public
                    </>
                  ) : postData.type === "PRIVATE" ? (
                    <>
                      <Users className="w-4 h-4" />
                      Close Friends Only
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      Private
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-center mt-6">
              <Button
                onClick={handleSubmit}
                disabled={isDisabled}
                className="px-8 flex justify-center items-center gap-2 py-3 rounded-xl text-sm font-semibold bg-transparent text-[var(--neon-color)] disabled:text-[var(--text)] border border-[var(--neon-color)] disabled:border-[var(--text)] hover:border-[var(--neon-color)] transition-all duration-300 shadow-lg transform hover:scale-105 hover:shadow-[0_0_20px_var(--neon-border)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none disabled:hover:shadow-none disabled:hover:scale-100"
              >
                Submit
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CreatePostPopup;
