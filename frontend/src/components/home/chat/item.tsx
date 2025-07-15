import { motion } from "framer-motion";
import { WSMessage } from "@/types/entities/websocket.entity";

interface MessageItemProps {
  message: WSMessage;
  isOwnMessage: boolean;
}

const MessageItem = ({ message, isOwnMessage }: MessageItemProps) => {
  const formatTime = (timestamp: Date) =>
    new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`mb-3 flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`
          p-3 rounded-lg max-w-[70%] sm:max-w-md 
          break-all overflow-wrap-anywhere word-break-break-all
          ${isOwnMessage ? "bg-blue-600 text-white" : "bg-gray-700 text-white"}
        `}
      >
        <div className="leading-relaxed break-all">{message.text}</div>
        <div className="text-xs mt-1 opacity-75 text-right">
          {formatTime(message.timestamp)}
        </div>
      </div>
    </motion.div>
  );
};

export default MessageItem;
