import { ChangeEvent, KeyboardEvent } from "react";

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
    <div className="p-3 border-t border-gray-600">
      <div className="flex space-x-2">
        <input
          type="text"
          value={messageText}
          onChange={onInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={!isConnected}
        />
        <button
          onClick={onSendMessage}
          disabled={!messageText.trim() || !isConnected}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
