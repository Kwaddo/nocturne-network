import { ChangeEvent, KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";

interface MessageInputProps {
  messageText: string;
  isConnected: boolean;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSendMessage: () => void;
}

const MessageInput = ({
  messageText,
  isConnected,
  onInputChange,
  onSendMessage,
}: MessageInputProps) => {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSendMessage();
    }
  };

  return (
    <div className="p-3 border-[var(--placeholder-600)]">
      <div className="flex space-x-2">
        <input
          type="text"
          value={messageText}
          maxLength={500}
          onChange={onInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-[var(--gray-700)] text-[var(--text)] px-3 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--neon-color)]"
          disabled={!isConnected}
        />
        <button
          onClick={onSendMessage}
          disabled={!messageText.trim() || !isConnected}
          className="text-[var(--text)] rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group"
        >
          <SendHorizontal className="group-enabled:hover:stroke-[var(--neon-color)]" />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
