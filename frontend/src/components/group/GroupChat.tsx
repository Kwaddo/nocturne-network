import {
  useRef,
  useEffect,
  useCallback,
  useState,
  UIEvent,
  ChangeEvent,
  FC,
} from "react";
import { useWebSocket } from "@/contexts/WebSocketContext";
import MessageInput from "../home/chat/input";
import { Group, GroupMember } from "@/types/entities/group.entity";
import { FaCrown } from "react-icons/fa";

interface GroupChatProps {
  group: Group;
  members: Promise<GroupMember[]>;
}

const GroupChat: FC<GroupChatProps> = ({ group, members }) => {
  const {
    isConnected,
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
    sendMessage,
  } = useWebSocket();

  const [messageText, setMessageText] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevMessagesLengthRef = useRef<number>(0);
  const isLoadingMoreRef = useRef<boolean>(false);

  const chatHistory = getGroupChatHistory(group.id);

  const scrollToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  useEffect(() => {
    loadGroupMessagesForChat(group.id, 1, false);
  }, [group.id, loadGroupMessagesForChat]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    const currentMessagesLength = chatHistory?.messages?.length || 0;

    if (!container) return;

    if (isLoadingMoreRef.current && prevScrollHeightRef.current > 0) {
      const newScrollTop = container.scrollHeight - prevScrollHeightRef.current;
      container.scrollTop = newScrollTop;
      prevScrollHeightRef.current = 0;
      isLoadingMoreRef.current = false;
    } else if (
      currentMessagesLength > prevMessagesLengthRef.current ||
      prevMessagesLengthRef.current === 0
    ) {
      scrollToBottom();
    }

    prevMessagesLengthRef.current = currentMessagesLength;
  }, [chatHistory?.messages, scrollToBottom]);

  useEffect(() => {
    prevScrollHeightRef.current = 0;
    prevMessagesLengthRef.current = 0;
    isLoadingMoreRef.current = false;
  }, [group.id]);

  const handleScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const container = e.currentTarget;
      if (
        container.scrollTop <= 10 &&
        chatHistory.hasMore &&
        !chatHistory.isLoading &&
        chatHistory.messages.length > 0 &&
        !isLoadingMoreRef.current
      ) {
        isLoadingMoreRef.current = true;
        prevScrollHeightRef.current = container.scrollHeight;
        loadMoreGroupMessages(group.id);
      }
    },
    [
      chatHistory.hasMore,
      chatHistory.isLoading,
      chatHistory.messages.length,
      group.id,
      loadMoreGroupMessages,
    ]
  );

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      sendMessage(group.id, messageText, true);
      setMessageText("");
    }
  };

  const [memberInfos, setMemberInfos] = useState<
    { avatar: string; username: string; isLeader: boolean }[]
  >([]);

  useEffect(() => {
    let isMounted = true;
    members.then((memberList) => {
      if (!isMounted) return;

      const leader = memberList.find((m) => m.is_leader);
      const others = memberList.filter((m) => !m.is_leader);

      const leaderInfo = leader
        ? {
            avatar: leader.avatar
              ? leader.avatar.startsWith("http")
                ? leader.avatar
                : `http://localhost:8080${leader.avatar}`
              : "",
            username: leader.username,
            isLeader: true,
          }
        : null;

      const otherInfos = others.map((m) => ({
        avatar: m.avatar
          ? m.avatar.startsWith("http")
            ? m.avatar
            : `http://localhost:8080${m.avatar}`
          : "",
        username: m.username,
        isLeader: false,
      }));

      setMemberInfos(leaderInfo ? [leaderInfo, ...otherInfos] : otherInfos);
    });
    return () => {
      isMounted = false;
    };
  }, [members]);

  return (
    <div className="fixed left-4 bottom-20 w-96 h-[85%] bg-[#000F1A] rounded-2xl shadow-xl border border-gray-600 z-40 flex flex-col">
      <div className="flex items-center justify-center p-2">
        {group.avatar ? (
          <img
            src={`http://localhost:8080${group.avatar}`}
            alt={group.title || "Group"}
            className="w-8 h-8 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const nextSibling = e.currentTarget
                .nextElementSibling as HTMLElement;
              if (nextSibling) {
                nextSibling.style.display = "flex";
              }
            }}
          />
        ) : null}
        <div
          className={`w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm ${
            group.avatar ? "hidden" : "flex"
          }`}
        >
          {(group.title || "G").charAt(0).toUpperCase()}
        </div>
        <div className="px-2 py-2 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-white">{group.title}</span>
          <span className="text-sm text-gray-400 mt-0.5 break-words max-w-[16rem] text-center">
            {(group.description || "").length > 50
              ? group.description?.slice(0, 50) + "…"
              : group.description || ""}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 justify-center px-4 pb-4">
        {memberInfos.map((member, idx) => (
          <div key={idx} className="relative">
            {member.avatar ? (
              <img
                src={member.avatar}
                alt={member.username}
                className="w-8 h-8 rounded-full border-2 shadow border-gray-600"
                title={member.isLeader ? "Leader" : "Member"}
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm border-2 shadow border-gray-600"
                title={member.isLeader ? "Leader" : "Member"}
              >
                {(member.username || "U").charAt(0).toUpperCase()}
              </div>
            )}
            {member.isLeader && (
              <span className="absolute -top-1 -right-1 bg-[#000F1A] rounded-full p-[2px]">
                <FaCrown className="text-yellow-400" size={14} title="Leader" />
              </span>
            )}
          </div>
        ))}
      </div>
      <div
        className="flex-1 overflow-y-auto p-3"
        ref={messagesContainerRef}
        onScroll={handleScroll}
        style={{ minHeight: 0 }}
      >
        {chatHistory.messages.length === 0 && (
          <div className="text-gray-400 text-center">There's nothing here!</div>
        )}
        {chatHistory.messages.map((msg, idx) => (
          <div key={msg.id ?? idx} className="flex items-start gap-2 mb-2">
            {msg.avatar ? (
              <img
                src={
                  msg.avatar
                    ? "http://localhost:8080" + msg.avatar
                    : "/default-avatar.png"
                }
                alt={msg.username}
                className="w-8 h-8 rounded-full border object-cover"
              />
            ) : (
              <span className="text-white font-semibold w-8 h-8 rounded-full border object-cover flex items-center justify-center bg-gradient-to-b from-[#003852] to-[#000F1A]">
                {msg.username ? msg.username.charAt(0).toUpperCase() : ""}
              </span>
            )}
            <div>
              <div className="text-xs text-gray-300 font-semibold">
                {msg.username}
              </div>
              <div className="bg-gray-100 px-3 py-2 rounded-lg text-gray-900 break-words max-w-xs">
                {msg.text}
              </div>
              <div className="text-[10px] text-gray-400">
                {msg.timestamp instanceof Date
                  ? msg.timestamp.toLocaleTimeString()
                  : new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="p-2">
        <MessageInput
          messageText={messageText}
          isConnected={isConnected}
          onInputChange={handleInputChange}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
};

export default GroupChat;
