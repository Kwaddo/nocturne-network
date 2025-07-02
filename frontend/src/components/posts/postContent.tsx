type PostContentProps = {
  content: string;
  media?: string;
};

function PostContent({ content, media }: PostContentProps) {
  const backendUrl = "http://localhost:8080";

  const isVideo = (mediaUrl: string) => {
    const videoExtensions = [".mp4", ".mov", ".avi", ".webm", ".mkv", ".flv"];
    const extension = mediaUrl.toLowerCase().split(".").pop();
    return extension && videoExtensions.includes(`.${extension}`);
  };

  const renderMedia = () => {
    if (!media) return null;

    const mediaUrl = backendUrl + media;

    if (isVideo(media)) {
      return (
        <video
          src={mediaUrl}
          controls
          className="rounded-md mb-2 w-full"
          preload="metadata"
        >
          Your browser does not support the video tag.
        </video>
      );
    } else {
      return (
        <img
          src={mediaUrl}
          alt="Post media"
          className="rounded-md mb-2 w-full"
        />
      );
    }
  };

  return (
    <div className="flex flex-col justify-around">
      {renderMedia()}
      <p className="text-white text-xl">{content}</p>
    </div>
  );
}

export default PostContent;
