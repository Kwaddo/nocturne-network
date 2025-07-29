import { CreatePostRequest } from "@/types/dto/posts.dto";
import { FC, ChangeEvent, MouseEvent, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import ContentInput from "./create-post/content";
import Categories from "./create-post/categories";
import MediaUpload from "./create-post/upload";
import Button from "../ui/button";
import { Eye, Lock } from "lucide-react";

interface CreatePostPopupProps {
  isOpen: boolean;
  onSubmit: (postData: FormData) => void;
  onClose: () => void;
  groupId?: number;
}

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const popupVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: -20,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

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
    type: "PRIVATE",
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
    setPostData({ content: "", categories: [], media: undefined, type: "PRIVATE" });
    setPreviewUrl(null);
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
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
            className="bg-[#2F2F2F] w-96 p-6 rounded-lg shadow-lg"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-3xl font-bold mb-4 text-white text-center">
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
            <div className="flex justify-center my-4">
              <button
                onClick={() => {
                  setPostData((prev) => {
                    const nextType =
                      prev.type === "PUBLIC"
                        ? "PRIVATE"
                        : prev.type === "PRIVATE"
                          ? "ALMOST PRIVATE"
                          : "PUBLIC";
                    return { ...prev, type: nextType };
                  });
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full transition-colors text-sm
      ${postData.type === "PUBLIC"
                    ? "bg-green-200 text-green-800"
                    : postData.type === "PRIVATE"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-200 text-red-800"
                  }`}
              >
                {postData.type === "PUBLIC" ? (
                  <>
                    <Eye className="w-4 h-4" />
                    Public
                  </>
                ) : postData.type === "PRIVATE" ? (
                  <>
                    <Eye className="w-4 h-4" />
                    Close Friends Only
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Almost Private
                  </>
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between space-x-4">
              <Button
                onClick={onClose}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition-colors"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Submit
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreatePostPopup;
