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
import { Group, GroupMember } from "@/types/entities/group.entity";
import { useAuth } from "@/contexts/AuthContext";
import GroupHeader from "./container/header";
import GroupMembers from "./container/members";
import GroupMessages from "./container/chat/messages";
import GroupChatInput from "./container/chat/input";
import GroupEvents from "./container/events";

interface GroupChatProps {
  group: Group;
  members: Promise<GroupMember[]>;
}

const GroupContainer: FC<GroupChatProps> = ({ group, members }) => {
  const {
    isConnected,
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
    sendMessage,
  } = useWebSocket();

  const { user } = useAuth();

  const [messageText, setMessageText] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevMessagesLengthRef = useRef<number>(0);
  const isLoadingMoreRef = useRef<boolean>(false);

  const chatHistory = getGroupChatHistory(group.id);

  // --- Tab state ---
  const [activeTab, setActiveTab] = useState<"chat" | "events">("chat");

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
      <GroupHeader group={group} />
      <GroupMembers memberInfos={memberInfos} user={user} />

      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-2">
        <button
          className={`flex-1 py-2 text-sm font-semibold transition ${
            activeTab === "chat"
              ? "text-neonBlue border-b-2 border-neonBlue"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("chat")}
        >
          Chat
        </button>
        <button
          className={`flex-1 py-2 text-sm font-semibold transition ${
            activeTab === "events"
              ? "text-neonBlue border-b-2 border-neonBlue"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("events")}
        >
          Events
        </button>
      </div>

      {/* Tab content */}
      <div className="flex-1 flex flex-col min-h-0">
        {activeTab === "chat" ? (
          <>
            <GroupMessages
              chatHistory={chatHistory}
              user={user}
              messagesContainerRef={messagesContainerRef}
              handleScroll={handleScroll}
            />
            <GroupChatInput
              messageText={messageText}
              isConnected={isConnected}
              handleInputChange={handleInputChange}
              handleSendMessage={handleSendMessage}
            />
          </>
        ) : (
          <GroupEvents group={group} user={user} />
        )}
      </div>
    </div>
  );
};

export default GroupContainer;
