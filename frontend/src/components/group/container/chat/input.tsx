import { FC, ChangeEvent } from "react";
import MessageInput from "@/components/common/chat/input";

const GroupChatInput: FC<{
  messageText: string;
  isConnected: boolean;
  handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleSendMessage: () => void;
}> = ({ messageText, isConnected, handleInputChange, handleSendMessage }) => (
  <div className="p-2">
    <MessageInput
      messageText={messageText}
      isConnected={isConnected}
      onInputChange={handleInputChange}
      onSendMessage={handleSendMessage}
    />
  </div>
);

export default GroupChatInput;
