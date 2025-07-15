interface OpenChatButtonProps {
  onToggleChat: () => void;
  isOpen: boolean;
}

const OpenChatButton = ({ onToggleChat, isOpen }: OpenChatButtonProps) => {
  return (
    <button
      onClick={onToggleChat}
      className={` w-12 h-12 text-white rounded-full shadow-lg transition-all duration-300 ${
        isOpen ? "bg-blue-700 scale-110" : "bg-blue-600 hover:bg-blue-700"
      }`}
    >
      <span className="text-2xl">{isOpen ? "✕" : "💬"}</span>
    </button>
  );
};

export default OpenChatButton;
