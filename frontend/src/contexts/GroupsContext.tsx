import { createContext, useContext } from "react";
import { Group, GroupMember } from "@/types/entities/group.entity";

export interface GroupsContextType {
  allGroups: Group[];
  userGroups: Group[];
  isUserGroupsLoading: boolean;
  userGroupsError: string | null;
  isAllGroupsLoading: boolean;
  allGroupsError: string | null;
  createGroup: (formData: FormData) => void;
  deleteGroup: (groupId: number) => void;
  sendGroupJoinRequest: (groupId: number) => void;
  joinGroup: (groupId: number, userId?: number) => void;
  declineGroup: (groupId: number, userId?: number) => void;
  inviteToGroup: (groupId: number, userId: number) => void;
  refreshGroups: () => void;
  isCreatingGroup: boolean;
  getGroupMembers: (groupId: number) => Promise<GroupMember[]>;
  leaveGroup: (groupId: number) => void;
}

export const GroupsContext = createContext<GroupsContextType | undefined>(
  undefined
);

export const useGroups = () => {
  const context = useContext(GroupsContext);
  if (!context) {
    throw new Error("useGroups must be used within a GroupsProvider");
  }
  return context;
};
