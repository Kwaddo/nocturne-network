import { useEffect, useState } from "react";

type PostContentProps = {
  content: string;
  media?: string;
  className?: string;
  reactions?: [string, number][];
  reactionEmojis?: Record<string, string>;
  isInProfile?: boolean;
  reactionType?: string;
};

const PostContent = ({
  content,
  media,
  className,
  reactions = [],
  reactionEmojis = {},
  isInProfile,
  reactionType,
}: PostContentProps) => {
  const backendUrl = "https://localhost:8080";
  const [blurredImage, setBlurredImage] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const isVideo = (mediaUrl: string) => {
    const videoExtensions = [".mp4", ".mov", ".avi", ".webm", ".mkv", ".flv"];
    const extension = mediaUrl.toLowerCase().split(".").pop();
    return extension && videoExtensions.includes(`.${extension}`);
  };

  useEffect(() => {
    if (!media || isVideo(media)) return;

    const createBlurredBackground = () => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = backendUrl + media;

      img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = Math.min(img.width, 800);
        canvas.height = Math.min(img.height, 800) * (img.height / img.width);

        ctx.filter = "blur(20px) brightness(0.8)";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = "none";

        setBlurredImage(canvas.toDataURL());
      };
    };

    createBlurredBackground();
  }, [media]);

  const renderMedia = () => {
    if (!media) return null;

    const mediaUrl = backendUrl + media;
    const aspectRatio =
      dimensions.width > 0 ? dimensions.width / dimensions.height : 1;

    if (isVideo(media)) {
      return (
        <div className="relative w-full rounded-lg overflow-hidden bg-gray-900">
          <video
            src={mediaUrl}
            controls
            className="w-full h-auto max-h-[80vh] mx-auto block"
            preload="metadata"
            style={{ aspectRatio }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    } else {
      return (
        <div
          className={`relative rounded-lg overflow-hidden ${
            !isInProfile
              ? "bg-gray-900"
              : "h-[100px] flex items-center justify-center"
          }`}
          style={{ aspectRatio }}
        >
          {blurredImage && !isInProfile && (
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={blurredImage}
                alt="Blurred background"
                loading="lazy"
                className={`${
                  isInProfile
                    ? "max-w-[100px] h-[80px]"
                    : "max-w-full max-h-[80vh]"
                } object-cover scale-105`}
                style={{ filter: "blur(20px) brightness(0.7)" }}
              />
              <div className="absolute inset-0 bg-black/30"></div>
            </div>
          )}
          <div
            className={`relative flex items-center justify-center ${
              !isInProfile && "size-full"
            }`}
          >
            <img
              src={mediaUrl}
              alt="Post media"
              loading="lazy"
              className={`${
                isInProfile ? "max-w-[100px]" : "max-w-full max-h-[80vh]"
              } object-contain rounded-lg shadow-xl`}
              style={{
                aspectRatio,
                maxHeight: "80vh",
              }}
            />
          </div>
        </div>
      );
    }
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
    <div
      className={`relative flex flex-col justify-between h-full p-1 ${className}`}
    >
      {content && (
        <p
          className={`text-white ${
            !isInProfile
              ? "text-base whitespace-pre-line break-words"
              : "text-[0.7em]"
          } px-1 ${
            media && isInProfile
              ? "h-[20px] truncate"
              : "max-h-[100px] overflow-y-auto"
          }`}
        >
          {content}
        </p>
      )}
      {renderMedia()}

      {reactions && reactionType && isInProfile ? (
        <div className="absolute flex gap-3 justify-center w-full bottom-[-4px] text-shadow-gray-500 text-shadow-md/40 cursor-default text-white text-sm font-semibold">
          {(() => {
            const upperType = reactionType?.toUpperCase();
            const emoji = upperType ? reactionEmojis[upperType] || "❓" : "❓";
            const rotateDeg = upperType ? emojiRotations[upperType] ?? 0 : 0;

            return (
              <div className="absolute bottom-[-4px] right-0 flex items-center gap-1 z-10">
                <span
                  style={{
                    display: "inline-block",
                    transform: `rotate(${rotateDeg}deg)`,
                  }}
                >
                  {emoji}
                </span>
              </div>
            );
          })()}
        </div>
      ) : reactions && !isInProfile ? (
        <div className="absolute flex gap-3 justify-center w-full bottom-[-4%] text-shadow-gray-500 text-shadow-md/40 cursor-default text-white text-sm font-semibold">
          {reactions.map(([reaction, count]) => {
            const emoji = reactionEmojis[reaction.toUpperCase()] || "❓";
            const rotateDeg = emojiRotations[reaction.toUpperCase()] ?? 0;
            return (
              <div key={reaction} className="flex items-center gap-1 z-10">
                <span
                  style={{
                    display: "inline-block",
                    transform: `rotate(${rotateDeg}deg)`,
                  }}
                >
                  {emoji}
                </span>
                <span>{count}</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export default PostContent;
