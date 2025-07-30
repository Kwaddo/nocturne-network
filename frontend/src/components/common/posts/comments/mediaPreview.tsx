import { X } from "lucide-react";

type MediaPreviewProps = {
  previewUrl: string | null;
  clearMedia: () => void;
};

const MediaPreview = ({ previewUrl, clearMedia }: MediaPreviewProps) =>
  previewUrl ? (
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
  ) : null;

export default MediaPreview;
