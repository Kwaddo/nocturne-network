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
      className={`mb-2 flex relative ${isOwnMessage ? "justify-end" : "justify-start"}`}
    >
      <div className={`w-[20px] h-[20px] absolute bottom-0 ${ isOwnMessage ? 'right-[-8px] rotate-360 bg-[#08bada]' : 'bg-[#002a3d] left-[-8px]  rotate-270'} clip-right-triangle`}></div>

      <div
        className={`
          px-3 py-1.5 rounded-lg sm:max-w-md 
          break-all overflow-wrap-anywhere word-break-break-all
          ${isOwnMessage ? "bg-[#08bada] text-white" : "bg-[#002a3d] text-white"}
        `}
      >
        <div className="leading-relaxed break-all max-w-52">{message.text}</div>
        <div className="text-[0.65em] mt-1 opacity-75 text-right">
          {formatTime(message.timestamp)}
        </div>
      </div>
    </motion.div>
  );
};

export default MessageItem;
