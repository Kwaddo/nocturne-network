import { CreatePostRequest } from "@/types/dto/posts.dto";
import { toast } from "sonner";
import { FC, ChangeEvent, MouseEvent, useState } from "react";

interface CreatePostPopupProps {
  onSubmit: (postData: FormData) => void;
  onClose: () => void;
}

const VALID_CATEGORIES = ["music", "art", "games", "sport", "general"];
const VALID_MEDIA_TYPES = [
  ".jpg",
  ".jpeg",
  ".png",
  ".svg",
  ".gif",
  ".webp",
  ".mp4",
  ".mov",
  ".avi",
];

const CreatePostPopup: FC<CreatePostPopupProps> = ({ onSubmit, onClose }) => {
  const [postData, setPostData] = useState<CreatePostRequest>({
    content: "",
    categories: [],
    media: undefined,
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

  const handleMediaUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileExtension = file.name.split(".").pop()?.toLowerCase();
      if (fileExtension && VALID_MEDIA_TYPES.includes(`.${fileExtension}`)) {
        setPostData((prev) => ({
          ...prev,
          media: file,
        }));

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      } else {
        toast.error(
          "Invalid media type. Please upload a valid image or video file."
        );
      }
    }
  };

  const handleSubmit = () => {
    const formData = new FormData();

    formData.append("content", postData.content);

    if (postData.categories.length > 0) {
      formData.append("categories", postData.categories.join(","));
    }

    if (postData.media) {
      formData.append("media", postData.media);
    }

    onSubmit(formData);
    onClose();
    setPostData({ content: "", categories: [], media: undefined });
    setPreviewUrl(null);
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isVideo = (file: File) => {
    return file.type.startsWith("video/");
  };

  const handleRemoveMedia = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setPostData((prev) => ({ ...prev, media: undefined }));
  };

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-black w-96 p-6 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold mb-4 text-white text-center">
          Create a Post
        </h2>

        <div className="mb-4">
          <label
            htmlFor="content"
            className="block text-sm font-medium text-white mb-2"
          >
            Content
          </label>
          <textarea
            id="content"
            name="content"
            value={postData.content}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-md p-2"
            rows={4}
            placeholder="Write your post content here..."
          />
        </div>

        <div className="mb-4">
          <label
            htmlFor="media"
            className="block text-sm font-medium text-white mb-2"
          >
            Upload Media
          </label>

          <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            {previewUrl && postData.media && (
              <button
                onClick={handleRemoveMedia}
                className="absolute top-2 right-2 z-20 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors"
              >
                ×
              </button>
            )}

            <button
              onClick={() => document.getElementById("media")?.click()}
              className="w-full"
            >
              {previewUrl && postData.media ? (
                <div className="w-full">
                  {isVideo(postData.media) ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-w-full max-h-48 mx-auto rounded"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-w-full max-h-48 mx-auto rounded"
                    />
                  )}
                </div>
              ) : (
                <div className="py-4">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-gray-400">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    Images: JPG, PNG, GIF, SVG, WebP | Videos: MP4, MOV, AVI
                  </p>
                </div>
              )}
            </button>
          </div>

          <input
            id="media"
            type="file"
            accept={VALID_MEDIA_TYPES.join(",")}
            onChange={handleMediaUpload}
            className="hidden"
          />
        </div>

        <div className="mb-6">
          <p className="block text-sm font-medium text-white mb-3">
            Categories
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {VALID_CATEGORIES.map((category) => {
              const isSelected = postData.categories.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`
                    px-2.5 py-1.5 rounded-full text-sm font-small transition-all duration-200 
                    border-2 capitalize cursor-pointer
                    ${
                      isSelected
                        ? `bg-gray-700 hover:bg-gray-600 text-gray-300 border-gray-600 hover:border-gray-500 scale-105`
                        : `text-white shadow-lg`
                    }
                  `}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between space-x-4">
          <button
            onClick={onClose}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPopup;
