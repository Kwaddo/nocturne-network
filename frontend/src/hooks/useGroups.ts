import { groupsClient } from "@/lib/api/clients";
import { useQuery } from "@tanstack/react-query";
// import { toast } from "sonner";
import { Group } from "@/types/entities/group.entity";

interface UseGroupsReturn {
  allGroups: Group[];
  userGroups?: Group[];
  isUserGroupsLoading?: boolean;
  userGroupsError?: string | null;
  isAllGroupsLoading: boolean;
  allGroupsError: string | null;
  refreshUserGroups: () => void;
  refreshAllGroups: () => void;
}

export const useGroups = (): UseGroupsReturn => {
  const {
    data: allGroupsData,
    isLoading: isAllGroupsLoading,
    isError: isAllGroupsError,
    error: allGroupsError,
    refetch: refetchAllGroups,
  } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await groupsClient.getAllGroups.query();

      if (response.status !== 200) {
        throw new Error(`Failed to fetch groups: ${response.status}`);
      }

      return response.body;
    },
  });

  const {
    data: userGroupsData,
    isLoading: isUserGroupsLoading,
    isError: isUserGroupsError,
    error: userGroupsError,
    refetch: refetchUserGroups,
  } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await groupsClient.getUserGroups.query();

      if (response.status !== 200) {
        throw new Error(`Failed to fetch groups: ${response.status}`);
      }

      return response.body;
    },
  });

  const refreshAllGroups = () => {
    refetchAllGroups();
  };

  const refreshUserGroups = () => {
    refetchUserGroups();
  };

  return {
    allGroups: allGroupsData?.groups || [],
    userGroups: userGroupsData?.groups || [],
    isUserGroupsLoading: isUserGroupsLoading,
    userGroupsError: isUserGroupsError
      ? userGroupsError?.message || "Failed to fetch groups"
      : null,
    isAllGroupsLoading: isAllGroupsLoading,
    allGroupsError: isAllGroupsError
      ? allGroupsError?.message || "Failed to fetch groups"
      : null,
    refreshAllGroups,
    refreshUserGroups,
  };
};
