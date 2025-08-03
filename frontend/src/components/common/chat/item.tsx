import { motion } from "framer-motion";
import { WSMessage } from "@/types/entities/websocket.entity";
import { formatTime } from "@/lib/date";

interface MessageItemProps {
  message: WSMessage;
  isOwnMessage: boolean;
}

const MessageItem = ({ message, isOwnMessage }: MessageItemProps) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className={`mb-2 flex relative ${
      isOwnMessage ? "justify-end" : "justify-start"
    }`}
  >
    <div
      className={`w-[20px] h-[20px] absolute bottom-0 ${
        isOwnMessage
          ? "right-[-5px] rotate-360 bg-[var(--neon-color)]"
          : "bg-[var(--msg-text)] left-[-5px] rotate-270"
      } clip-right-triangle`}
    ></div>

    <div
      className={`
          px-3 py-1.5 rounded-lg sm:max-w-md 
          break-all overflow-wrap-anywhere word-break-break-all
          ${
            isOwnMessage ? "bg-[var(--neon-color)] text-[var(--text2)]" : "bg-[var(--msg-text)] text-[var(--text)]"
          }
        `}
    >
      <div className="leading-relaxed break-all max-w-52">{message.text}</div>
      <div className="text-[0.65em] mt-1 opacity-75 text-right">
        {formatTime(message.timestamp)}
      </div>
    </div>
  </motion.div>
);

export default MessageItem;
