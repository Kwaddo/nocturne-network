import { FC, ReactNode } from "react";
import { groupsClient } from "@/lib/api/clients";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { GroupsContext, GroupsContextType } from "@/contexts/GroupsContext";

interface GroupsProviderProps {
  children: ReactNode;
}

export const GroupsProvider: FC<GroupsProviderProps> = ({ children }) => {
  const queryClient = useQueryClient();

  const {
    data: allGroupsData,
    isLoading: isAllGroupsLoading,
    isError: isAllGroupsError,
    error: allGroupsError,
    refetch: refetchAllGroups,
  } = useQuery({
    queryKey: ["allGroups"],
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
    queryKey: ["userGroups"],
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
      queryClient.invalidateQueries({ queryKey: ["allGroups"] });
      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
      toast.success("Group created successfully!");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error.body));
    },
  });

  const createGroup = (formData: FormData) => {
    createGroupMutation.mutate({ body: formData });
  };

  const refreshGroups = () => {
    refetchAllGroups();
    refetchUserGroups();
  };

  const value: GroupsContextType = {
    allGroups: allGroupsData?.groups || [],
    userGroups: userGroupsData?.groups || [],
    isUserGroupsLoading: isUserGroupsLoading,
    userGroupsError: isUserGroupsError
      ? userGroupsError?.message || "Failed to fetch user groups"
      : null,
    isAllGroupsLoading: isAllGroupsLoading,
    allGroupsError: isAllGroupsError
      ? allGroupsError?.message || "Failed to fetch all groups"
      : null,
    createGroup,
    refreshGroups,
    isCreatingGroup: createGroupMutation.isPending,
  };

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  );
};

export default GroupsProvider;
