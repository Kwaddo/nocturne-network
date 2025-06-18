import { FC } from "react";

interface CreatePostButtonProps {
  onClick: () => void;
}

const CreatePostButton: FC<CreatePostButtonProps> = ({ onClick }) => {
  return (
    <div className="absolute bottom-18 left-1/2 transform -translate-x-1/2">
      <button
        onClick={onClick}
        className="bg-[#00527A] text-white w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors"
      >
        <span className="text-3xl font-bold">+</span>
      </button>
    </div>
  );
};

export default CreatePostButton;
