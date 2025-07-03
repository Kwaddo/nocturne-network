import { groupsClient } from "@/lib/api/clients";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Group } from "@/types/entities/group.entity";
import { getErrorMessage } from "@/lib/utils";

interface UseGroupsReturn {
  allGroups: Group[];
  userGroups?: Group[];
  isUserGroupsLoading?: boolean;
  userGroupsError?: string | null;
  isAllGroupsLoading: boolean;
  allGroupsError: string | null;
  createGroup: (formData: FormData) => void;
}

export const useGroups = (): UseGroupsReturn => {
  const queryClient = useQueryClient();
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

  const createGroupMutation = groupsClient.createGroup.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Group created successfully!");
      refetchUserGroups();
      refetchAllGroups();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error.body));
    },
  });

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
    createGroup: (formData) => {
      createGroupMutation.mutate({ body: formData });
    },
  };
};
