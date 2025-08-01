import { FC, UIEvent, RefObject } from "react";
import { UserChatHistory } from "@/types/entities/websocket.entity";
import { User } from "@/types/entities/auth.entity";
import { formatTime } from "@/lib/date";

const GroupMessages: FC<{
  chatHistory: UserChatHistory;
  user: User | null;
  messagesContainerRef: RefObject<HTMLDivElement | null>;
  handleScroll: (e: UIEvent<HTMLDivElement>) => void;
}> = ({ chatHistory, user, messagesContainerRef, handleScroll }) => (
  <div
    className="flex-1 overflow-y-auto p-3 scrollBar-Style2"
    ref={messagesContainerRef}
    onScroll={handleScroll}
    style={{ minHeight: 0 }}
  >
    {chatHistory.messages.length === 0 && (
      <div className="text-[var(--text)] text-center">There's nothing here!</div>
    )}
    {chatHistory.messages.map((msg, idx) => {
      const isOwnMessage =
        user && (msg.from === user.id || msg.username === user.username);

      return (
        <div
          key={
            msg.id
              ? `${msg.id}-${msg.timestamp}-${idx}`
              : `${msg.username}-${msg.timestamp}-${idx}`
          }
          className={`flex mb-2 ${
            isOwnMessage ? "justify-end" : "justify-start"
          }`}
        >
          {!isOwnMessage &&
            (msg.avatar ? (
              <img
                src={
                  msg.avatar
                    ? "https://localhost:8080" + msg.avatar
                    : "/default-avatar.png"
                }
                alt={msg.username}
                className="w-7 h-7 rounded-full object-cover mr-2"
              />
            ) : (
              <span className="text-white font-semibold w-7 h-7 rounded-full object-cover flex items-center justify-center bg-gradient-to-b from-[#003852] to-[#000F1A] text-xs mr-2">
                {msg.username ? msg.username.charAt(0).toUpperCase() : ""}
              </span>
            ))}
          <div className="relative flex flex-col max-w-9/12">
            <div
              className={`w-2 h-4 absolute top-2 ${
                isOwnMessage ? "right-[-6px]" : "left-[-6px]"
              }`}
              style={{
                clipPath: isOwnMessage
                  ? "polygon(0 0, 100% 50%, 0 100%)"
                  : "polygon(100% 0, 0 50%, 100% 100%)",
                background: isOwnMessage ? "#08bada" : "#002a3d",
              }}
            ></div>
            <div
              className={`px-3 py-2 rounded-lg max-w-xs break-words ${
                isOwnMessage
                  ? "bg-[#08bada] text-white"
                  : "bg-[#002a3d] text-white"
              }`}
            >
              {!isOwnMessage && (
                <div className="text-[0.65em] font-semibold text-neonBlue">
                  {msg.username}
                </div>
              )}
              <div>{msg.text}</div>
              <div
                className={`text-[0.5em] text-right ${
                  isOwnMessage ? "text-white" : "text-gray-400"
                }`}
              >
                {formatTime(msg.timestamp)}
              </div>
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export default GroupMessages;
