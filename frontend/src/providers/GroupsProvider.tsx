import { FC, ReactNode, useMemo, useCallback } from "react";
import { groupsClient } from "@/lib/api/clients";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { GroupsContext, GroupsContextType } from "@/contexts/GroupsContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

interface GroupsProviderProps {
  children: ReactNode;
}

export const GroupsProvider: FC<GroupsProviderProps> = ({ children }) => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();
  const { handleApiError, toApiError } = useApiErrorHandler();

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
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const deleteGroupMutation = groupsClient.deleteGroup.useMutation({
    onSuccess: (response) => {
      toast.success(response.body.message);
      queryClient.invalidateQueries({ queryKey: ["allGroups"] });
      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const leaveGroupMutation = groupsClient.leave.useMutation({
    onSuccess: (response, variables) => {
      toast.success(response.body.message);
      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
      queryClient.invalidateQueries({ queryKey: ["allGroups"] });
      const groupId = variables.query.group_id;
      const group = allGroupsData?.groups?.find((g) => g.id === groupId);
      const leaderId = group?.leader_id;
      sendNotification(
        "GROUP_LEAVE",
        leaderId,
        undefined,
        undefined,
        undefined,
        groupId
      );
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const requestJoinGroupMutation = groupsClient.requestJoinGroup.useMutation({
    onSuccess: (response, variables) => {
      toast.success(response.body.message);

      const groupId = variables.body.group_id;
      const group = allGroupsData?.groups?.find((g) => g.id === groupId);
      const leaderId = group?.leader_id;

      if (leaderId) {
        sendNotification(
          "GROUP_JOIN_REQUEST",
          leaderId,
          undefined,
          undefined,
          undefined,
          groupId
        );
      }

      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const inviteToGroupMutation = groupsClient.inviteToGroup.useMutation({
    onSuccess: (response, variables) => {
      toast.success(response.body.message);

      const groupId = variables.body.group_id;
      const userId = variables.body.user_id;

      sendNotification(
        "GROUP_JOIN_INVITE",
        userId,
        undefined,
        undefined,
        undefined,
        groupId
      );

      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const declineGroupRequestMutation = groupsClient.declineJoinGroup.useMutation(
    {
      onSuccess: (response, variables) => {
        toast.success(response.body.message);

        const groupId = variables.body.group_id;
        const group = allGroupsData?.groups?.find((g) => g.id === groupId);
        const leaderId = group?.leader_id;
        const userId = variables.body.user_id;

        if (userId) {
          sendNotification(
            "GROUP_REQUEST_REJECTED",
            userId,
            undefined,
            undefined,
            undefined,
            groupId
          );
        } else {
          if (leaderId) {
            sendNotification(
              "GROUP_INVITE_REJECTED",
              leaderId,
              undefined,
              undefined,
              undefined,
              groupId
            );
          }
        }

        queryClient.invalidateQueries({ queryKey: ["userGroups"] });
      },
      onError: (error) => {
        handleApiError(toApiError(error));
        toast.error(getErrorMessage(error.body));
      },
    }
  );

  const joinGroupMutation = groupsClient.joinGroup.useMutation({
    onSuccess: (response, variables) => {
      const groupId = variables.body.group_id;
      const group = allGroupsData?.groups?.find((g) => g.id === groupId);
      const leaderId = group?.leader_id;
      const userId = variables.body.user_id;

      if (userId) {
        sendNotification(
          "GROUP_REQUEST_ACCEPTED",
          userId,
          undefined,
          undefined,
          undefined,
          groupId
        );
      } else {
        if (leaderId) {
          sendNotification(
            "GROUP_INVITE_ACCEPTED",
            leaderId,
            undefined,
            undefined,
            undefined,
            groupId
          );
        }
      }

      toast.success(response.body.message);
      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
      queryClient.invalidateQueries({ queryKey: ["allGroups"] });
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
  });

  const getGroupMembers = useCallback(
    async (groupId: number) => {
      try {
        const response = await groupsClient.getMembers.query({
          query: { group_id: groupId.toString() },
        });
        if (response.status !== 200) {
          throw new Error(
            (response.body as { message?: string })?.message ||
              "Failed to fetch group members"
          );
        }
        return response.body.members;
      } catch (error) {
        handleApiError(toApiError(error));
        const errorMessage = (error as { body?: unknown })?.body;
        toast.error(getErrorMessage(errorMessage));
        return [];
      }
    },
    [handleApiError, toApiError]
  );

  const value = useMemo<GroupsContextType>(
    () => ({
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
      createGroup: async (formData: FormData) => {
        try {
          await createGroupMutation.mutateAsync({ body: formData });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      deleteGroup: async (groupId: number) => {
        try {
          await deleteGroupMutation.mutateAsync({
            query: { group_id: groupId.toString() },
            body: undefined,
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      joinGroup: async (groupId: number, userId?: number) => {
        try {
          await joinGroupMutation.mutateAsync({
            body: { group_id: groupId, user_id: userId },
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      inviteToGroup: async (groupId: number, userId: number) => {
        try {
          await inviteToGroupMutation.mutateAsync({
            body: { group_id: groupId, user_id: userId },
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      declineGroup: async (groupId: number, userId?: number) => {
        try {
          await declineGroupRequestMutation.mutateAsync({
            body: { group_id: groupId, user_id: userId },
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      sendGroupJoinRequest: async (groupId: number) => {
        try {
          await requestJoinGroupMutation.mutateAsync({
            body: { group_id: groupId },
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      refreshGroups: async () => {
        await refetchAllGroups();
        await refetchUserGroups();
      },
      leaveGroup: async (groupId: number) => {
        try {
          await leaveGroupMutation.mutateAsync({
            query: { group_id: groupId },
            body: undefined,
          });
        } catch (error) {
          handleApiError(toApiError(error));
          const errorMessage = (error as { body?: unknown })?.body;
          toast.error(getErrorMessage(errorMessage));
        }
      },
      isCreatingGroup: createGroupMutation.isPending,
      getGroupMembers,
    }),
    [
      allGroupsData?.groups,
      userGroupsData?.groups,
      isUserGroupsLoading,
      isUserGroupsError,
      userGroupsError?.message,
      isAllGroupsLoading,
      isAllGroupsError,
      allGroupsError?.message,
      createGroupMutation,
      getGroupMembers,
      handleApiError,
      toApiError,
      deleteGroupMutation,
      joinGroupMutation,
      inviteToGroupMutation,
      declineGroupRequestMutation,
      requestJoinGroupMutation,
      refetchAllGroups,
      refetchUserGroups,
      leaveGroupMutation,
    ]
  );

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  );
};

export default GroupsProvider;
