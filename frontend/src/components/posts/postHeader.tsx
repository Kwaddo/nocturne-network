import { formatTimestamp } from "@/lib/date";

type PostHeaderProps = {
  username: string;
  createdAt: string;
  commentCount: number;
};

function PostHeader({ username, createdAt, commentCount }: PostHeaderProps) {
  return (
    <div className="flex justify-between items-center mb-2">
      <h3 className="text-[#BFBFBF] font-bold">{username}</h3>
      <div className="flex items-center space-x-2">
        <div className="flex flex-col items-end space-y-1">
          <span className="text-sm text-[#BFBFBF]/70">
            {formatTimestamp(createdAt)}
          </span>
          {commentCount > 0 && (
            <span className="text-sm text-[#BFBFBF]/70">
              Comments: {commentCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default PostHeader;
