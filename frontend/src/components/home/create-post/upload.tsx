import { FC, ChangeEvent, MouseEvent } from "react";
import { toast } from "sonner";

interface MediaUploadProps {
  media?: File;
  previewUrl: string | null;
  onMediaUpload: (file: File | undefined) => void;
  onPreviewUrlChange: (url: string | null) => void;
}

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

const MediaUpload: FC<MediaUploadProps> = ({
  media,
  previewUrl,
  onMediaUpload,
  onPreviewUrlChange,
}) => {
  const handleMediaUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileExtension = file.name.split(".").pop()?.toLowerCase();
      if (fileExtension && VALID_MEDIA_TYPES.includes(`.${fileExtension}`)) {
        onMediaUpload(file);
        const url = URL.createObjectURL(file);
        onPreviewUrlChange(url);
      } else {
        toast.error(
          "Invalid media type. Please upload a valid image or video file."
        );
      }
    }
  };

  const handleRemoveMedia = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onPreviewUrlChange(null);
    onMediaUpload(undefined);
  };

  const isVideo = (file: File) => {
    return file.type.startsWith("video/");
  };

  return (
    <div className="mb-4">
      <label
        htmlFor="media"
        className="block text-sm font-medium text-white mb-2"
      >
        Upload Media
      </label>

      <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
        {previewUrl && media && (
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
          {previewUrl && media ? (
            <div className="w-full">
              {isVideo(media) ? (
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
  );
};

export default MediaUpload;
