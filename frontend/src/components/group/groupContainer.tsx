import { useRef, useEffect, useCallback, useState, UIEvent, FC } from "react";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { Group, GroupMember } from "@/types/entities/group.entity";
import { useAuth } from "@/contexts/AuthContext";
import GroupHeader from "./container/header";
import GroupMembers from "./container/members";
import GroupMessages from "./container/chat/messages";
import GroupChatInput from "./container/chat/input";
import GroupEventsView from "./container/viewEvents";
import GroupInfo from "../common/popups/groupInfoPopup";
import { HiOutlineInformationCircle } from "react-icons/hi2";
import { useGroups } from "@/contexts/GroupsContext";
import InviteUserPopup from "../common/popups/inviteUserPopup";
import LoadingIndicator from "@/components/ui/loading";
import {
  handleInputChange,
  handleSendMessage,
  handleOpenInvitePopup,
  handleCloseInvitePopup,
  handleOpenGroupInfo,
  handleCloseGroupInfo,
  handleTabSwitch,
} from "@/utils/groups.utils";
import { Calendar, MessageCircle, UserRoundPlus } from "lucide-react";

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
    leader_id: number;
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

  const smoothScrollTo = (element: HTMLElement, to: number, duration = 200) => {
    const start = element.scrollTop;
    const change = to - start;
    const startTime = performance.now();

    function animateScroll(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      element.scrollTop = start + change * progress;
      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    }
    requestAnimationFrame(animateScroll);
  };

  useEffect(() => {
    loadGroupMessagesForChat(group.id, 1, false);
  }, [group.id, loadGroupMessagesForChat]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    const currentMessagesLength = chatHistory?.messages?.length || 0;

    if (!container) return;

    if (isLoadingMoreRef.current && prevScrollHeightRef.current > 0) {
      const newScrollTop = container.scrollHeight - prevScrollHeightRef.current;
      smoothScrollTo(container, newScrollTop, 180);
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
      bg-transparent
      rounded-2xl
      shadow-xl
      border
      border-[var(--gray-700)]
      z-40
      flex
      flex-col
      -translate-x-1/2
      -translate-y-[50vh]

      md:w-[32rem]
      md:max-w-[90vw]

      lg:left-4
      lg:top-20
      lg:w-95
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
          <GroupHeader group={group} />
          <div className="px-2 py-2 mt-1 flex flex-col items-left justify-center gap-1">
            <span className="text-lg max-md:text-sm font-bold text-[var(--border-100)] text-left max-md:w-35 truncate mb-0.5">
              {group.title}
            </span>
            <GroupMembers members={members} user={user} inHeader={true} />
          </div>
        </div>
        <div className="absolute items-center justify-center top-3 right-2 flex">
          {user?.id === group.leader_id && (
            <button
              className="p-1.5 rounded-full transition"
              title="Invite Users"
              onClick={() => handleOpenInvitePopup(setIsInviteOpen)}
            >
              <UserRoundPlus
                className="text-[var(--border-100)] hover:text-[var(--neon-color)] cursor-pointer"
                size={20}
              />
            </button>
          )}
          <button
            className="p-1.5 rounded-full transition flex"
            title="Group Info"
            onClick={() => handleOpenGroupInfo(group, setSelectedGroup)}
          >
            <HiOutlineInformationCircle
              className="text-[var(--border-100)] hover:text-[var(--neon-color)] cursor-pointer"
              size={20}
            />
          </button>
        </div>
      </div>

      {user?.id === group.leader_id && (
        <InviteUserPopup
          open={isInviteOpen}
          members={members}
          onClose={() => handleCloseInvitePopup(setIsInviteOpen)}
          onInvite={(userId) => {
            inviteToGroup(group.id, userId);
          }}
        />
      )}

      <GroupInfo
        group={selectedGroup}
        onClose={() => handleCloseGroupInfo(setSelectedGroup)}
        onRequestJoin={() => {}}
      />

      <div className="relative border-b border-[var(--gray-700)] mb-2">
        <div className="flex">
          <button
            className={`flex-1 flex justify-center py-2 text-sm font-semibold transition-colors duration-200 ${
              activeTab === "chat" ? "text-[var(--neon-color)]" : "text-gray-400"
            }`}
            onClick={() =>
              handleTabSwitch(
                "chat",
                activeTab,
                setActiveTab,
                messagesContainerRef,
                setScrollPositions
              )
            }
          >
            <MessageCircle size={21} />
          </button>
          <button
            className={`flex-1 flex justify-center py-2 text-sm font-semibold transition-colors duration-200 ${
              activeTab === "events" ? "text-[var(--neon-color)]" : "text-gray-400"
            }`}
            onClick={() =>
              handleTabSwitch(
                "events",
                activeTab,
                setActiveTab,
                messagesContainerRef,
                setScrollPositions
              )
            }
          >
            <Calendar size={21} />
          </button>
        </div>

        {/* Sliding indicator bar */}
        <div
          className="absolute bottom-0 h-0.5 bg-[var(--neon-color)] transition-all duration-300 ease-in-out"
          style={{
            width: "50%",
            left: activeTab === "chat" ? "0%" : "50%",
          }}
        />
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
                handleInputChange={(e) => handleInputChange(e, setMessageText)}
                handleSendMessage={() =>
                  handleSendMessage(
                    group.id,
                    messageText,
                    sendMessage,
                    setMessageText
                  )
                }
              />
            </>
          )
        ) : (
          <GroupEventsView group={group} />
        )}
      </div>
    </div>
  );
};

export default GroupContainer;
