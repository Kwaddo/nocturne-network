import { ChangeEvent, RefObject } from "react";
import { Group } from "@/types/entities/group.entity";

export const handleInputChange = (
  e: ChangeEvent<HTMLInputElement>,
  setMessageText: (val: string) => void
) => {
  setMessageText(e.target.value);
};

export const handleSendMessage = (
  groupId: number,
  messageText: string,
  sendMessage: (groupId: number, text: string, flag: boolean) => void,
  setMessageText: (val: string) => void
) => {
  if (messageText.trim()) {
    sendMessage(groupId, messageText, true);
    setMessageText("");
  }
};

export const handleOpenInvitePopup = (
  setIsInviteOpen: (val: boolean) => void
) => {
  setIsInviteOpen(true);
};

export const handleCloseInvitePopup = (
  setIsInviteOpen: (val: boolean) => void
) => {
  setIsInviteOpen(false);
};

export const handleOpenGroupInfo = (
  group: Group,
  setSelectedGroup: (
    val: {
      id: number;
      name: string;
      leader_id: number;
      icon: string;
      description?: string;
    } | null
  ) => void
) => {
  setSelectedGroup({
    id: group.id,
    name: group.title,
    icon: group.avatar
      ? group.avatar.startsWith("https")
        ? group.avatar
        : `https://localhost:8080${group.avatar}`
      : "",
    leader_id: group.leader_id,
    description: group.description,
  });
};

export const handleCloseGroupInfo = (setSelectedGroup: (val: null) => void) => {
  setSelectedGroup(null);
};

export const handleTabSwitch = (
  tab: "chat" | "events",
  activeTab: "chat" | "events",
  setActiveTab: (tab: "chat" | "events") => void,
  messagesContainerRef: RefObject<HTMLDivElement | null>,
  setScrollPositions: (
    fn: (prev: { [tab: string]: number }) => { [tab: string]: number }
  ) => void
) => {
  if (activeTab === "chat" && messagesContainerRef.current) {
    setScrollPositions((prev) => ({
      ...prev,
      chat: messagesContainerRef.current!.scrollTop,
    }));
  }
  setActiveTab(tab);
};

export const leaveGroupHandler = async (
  groupId: number,
  leaveGroup: (groupId: number) => void,
  navigate: (to: string) => void | Promise<void>
) => {
  leaveGroup(groupId);
  navigate("/");
};
