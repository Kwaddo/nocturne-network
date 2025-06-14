interface PostProps {
  username: string;
  content: string;
  timestamp: string;
}

const Post = ({ username, content, timestamp }: PostProps) => {
  return (
    <div className="w-full bg-[#00527A] rounded-md p-4 transform hover:scale-105 transition-transform duration-300 h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-[#BFBFBF] font-bold">{username}</h3>
        <span className="text-sm text-[#BFBFBF]/70">{timestamp}</span>
      </div>
      <p className="text-white">{content}</p>
      <div className="mt-4 flex justify-end space-x-3">
        <button className="text-[#BFBFBF] hover:text-white">Like</button>
        <button className="text-[#BFBFBF] hover:text-white">Comment</button>
        <button className="text-[#BFBFBF] hover:text-white">Share</button>
      </div>
    </div>
  );
};

export default Post;
