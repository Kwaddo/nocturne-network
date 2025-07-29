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
import GroupEventsView from "./container/events/view";
import GroupInfo from "../home/groupInfoPopup";
import { HiOutlineInformationCircle, HiOutlineUserPlus } from "react-icons/hi2";
import { useGroups } from "@/contexts/GroupsContext";
import InviteUserPopup from "./inviteUserPopup";
import LoadingIndicator from "@/components/ui/loading";

interface GroupContainerProps {
  group: Group;
  members: Promise<GroupMember[]>;
  isLoading?: boolean;
}

const GroupContainer: FC<GroupContainerProps> = ({
  group,
  members,
  isLoading,
}) => {
  const {
    isConnected,
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
    sendMessage,
  } = useWebSocket();
  const { inviteToGroup } = useGroups();

  const { user } = useAuth();

  const [messageText, setMessageText] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevMessagesLengthRef = useRef<number>(0);
  const isLoadingMoreRef = useRef<boolean>(false);

  const chatHistory = getGroupChatHistory(group.id);

  const [activeTab, setActiveTab] = useState<"chat" | "events">("chat");
  const [selectedGroup, setSelectedGroup] = useState<null | {
    id: number;
    name: string;
    icon: string;
    description?: string;
  }>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [scrollPositions, setScrollPositions] = useState<{
    [tab: string]: number;
  }>({});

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

  const handleOpenInvitePopup = () => {
    setIsInviteOpen(true);
  };

  const handleCloseInvitePopup = () => {
    setIsInviteOpen(false);
  };

  const handleOpenGroupInfo = () => {
    setSelectedGroup({
      id: group.id,
      name: group.title,
      icon: group.avatar
        ? group.avatar.startsWith("https")
          ? group.avatar
          : `https://localhost:8080${group.avatar}`
        : "",
      description: group.description,
    });
  };

  const handleCloseGroupInfo = () => {
    setSelectedGroup(null);
  };

  const handleTabSwitch = (tab: "chat" | "events") => {
    if (activeTab === "chat" && messagesContainerRef.current) {
      setScrollPositions((prev) => ({
        ...prev,
        chat: messagesContainerRef.current!.scrollTop,
      }));
    }
    setActiveTab(tab);
  };

  useEffect(() => {
    if (activeTab === "chat" && messagesContainerRef.current) {
      const pos = scrollPositions.chat ?? 0;
      messagesContainerRef.current.scrollTop = pos;
    }
  }, [activeTab, scrollPositions]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoadingIndicator />
      </div>
    );
  }

  return (
    <div
      className="
      fixed
      left-1/2
      top-7/12
      w-[95vw]
      max-w-xs
      h-[70vh]
      bg-[#000F1A]
      rounded-2xl
      shadow-xl
      border
      border-gray-600
      z-40
      flex
      flex-col
      -translate-x-1/2
      -translate-y-[50vh]

      md:w-[32rem]
      md:max-w-[90vw]

      lg:left-4
      lg:top-20
      lg:w-96
      lg:max-w-none
      lg:translate-x-0
      lg:translate-y-0
      lg:h-[80vh]
      lg:fixed
    "
      style={{ transition: "all 0.2s" }}
    >
      <div
        className="flex items-center justify-between p-2 mb-2 flex-row"
        tabIndex={0}
      >
        <div className="flex-1 flex items-center">
          <GroupHeader group={group} onClick={handleOpenGroupInfo} />
          <div className="px-2 py-2 mb-0.5 flex flex-col items-left justify-center gap-1">
            <span className="text-xl font-bold text-white text-left">
              {group.title}
            </span>
            <GroupMembers members={members} user={user} inHeader={true} />
          </div>
        </div>
        <div className="absolute items-center gap-0.5 top-3 right-2 flex">
          <button
            className="p-2 rounded-full hover:bg-[#002535] transition flex"
            title="Invite Users"
            onClick={handleOpenInvitePopup}
          >
            <HiOutlineUserPlus className="text-neonBlue" size={22} />
          </button>
          <button
            className="p-2 rounded-full hover:bg-[#002535] transition flex"
            title="Group Info"
            onClick={handleOpenGroupInfo}
          >
            <HiOutlineInformationCircle className="text-neonBlue" size={22} />
          </button>
        </div>
      </div>


      {
        user?.id === group.leader_id && (
          <InviteUserPopup
            open={isInviteOpen}
            members={members}
            onClose={handleCloseInvitePopup}
            onInvite={(userId: number) => {
              inviteToGroup(group.id, userId);
            }}
          />
        )
      }

      <GroupInfo
        group={selectedGroup}
        onClose={handleCloseGroupInfo}
        onRequestJoin={() => { }}
      />

      <div className="flex border-b border-gray-700 mb-2">
        <button
          className={`flex-1 py-2 text-sm font-semibold transition ${activeTab === "chat"
              ? "text-neonBlue border-b-2 border-neonBlue"
              : "text-gray-400"
            }`}
          onClick={() => handleTabSwitch("chat")}
        >
          Chat
        </button>
        <button
          className={`flex-1 py-2 text-sm font-semibold transition ${activeTab === "events"
              ? "text-neonBlue border-b-2 border-neonBlue"
              : "text-gray-400"
            }`}
          onClick={() => handleTabSwitch("events")}
        >
          Events
        </button>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        {activeTab === "chat" ? (
          isLoading ? (
            <LoadingIndicator />
          ) : (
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
          )
        ) : (
          <GroupEventsView group={group} user={user} />
        )}
      </div>
    </div>
  );
};

export default GroupContainer;
