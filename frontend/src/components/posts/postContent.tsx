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
  const [dimensions, setDimensions] = useState({ width: 1, height: 1 });

  const isVideo = (mediaUrl: string) => {
    const videoExtensions = [".mp4", ".mov", ".avi", ".webm", ".mkv", ".flv"];
    const extension = mediaUrl.toLowerCase().split(".").pop();
    return extension && videoExtensions.includes(`.${extension}`);
  };

  useEffect(() => {
    if (!media || isVideo(media)) return;

    const img = new Image();
    img.src = backendUrl + media;

    img.onload = () => {
      setDimensions({ width: img.width, height: img.height });
    };
  }, [media]);

  const aspectRatio =
    dimensions.width > 0 && dimensions.height > 0
      ? dimensions.width / dimensions.height
      : 1.5;

  const renderMedia = () => {
    if (!media) return null;

    const mediaUrl = backendUrl + media;

    if (isVideo(media)) {
      return (
        <div className="relative w-full overflow-hidden rounded-lg bg-gray-900 max-h-[80vh]">
          <video
            src={mediaUrl}
            controls
            preload="metadata"
            className="w-full h-auto max-h-[80vh] rounded-lg"
            style={{ aspectRatio }}
          />
        </div>
      );
    }

    return (
      <div
        className={`relative w-full overflow-hidden rounded-lg ${
          isInProfile
            ? "h-[100px] flex items-center justify-center"
            : "max-h-80"
        }`}
        style={!isInProfile ? { aspectRatio } : {}}
      >
        <div className="w-full h-full">
          <img
            src={mediaUrl}
            alt="Post media"
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    );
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
    <div className={`relative flex flex-col justify-between p-1 ${className}`}>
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
        <div className="absolute flex gap-3 justify-center w-full bottom-[-4px] text-white text-sm font-semibold">
          {(() => {
            const upperType = reactionType.toUpperCase();
            const emoji = reactionEmojis[upperType] || "❓";
            const rotateDeg = emojiRotations[upperType] ?? 0;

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
        <div className="absolute flex gap-3 justify-center w-full bottom-[-4%] text-white text-sm font-semibold">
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
