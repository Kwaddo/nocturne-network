import { FC, ReactNode, useMemo, useCallback } from "react";
import { groupsClient } from "@/lib/api/clients";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { GroupsContext, GroupsContextType } from "@/contexts/GroupsContext";
import { useWebSocket } from "@/contexts/WebSocketContext";

interface GroupsProviderProps {
  children: ReactNode;
}

export const GroupsProvider: FC<GroupsProviderProps> = ({ children }) => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();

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

  const deleteGroupMutation = groupsClient.deleteGroup.useMutation({
    onSuccess: (response) => {
      toast.success(response.body.message);
      queryClient.invalidateQueries({ queryKey: ["allGroups"] });
      queryClient.invalidateQueries({ queryKey: ["userGroups"] });
    },
    onError: (error) => {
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
      toast.error(getErrorMessage(error.body));
    },
  });

  const getGroupMembers = useCallback(async (groupId: number) => {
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
      toast.error(getErrorMessage(error));
      return [];
    }
  }, []);

  const sendGroupJoinRequest = useCallback(
    (groupId: number) => {
      requestJoinGroupMutation.mutateAsync({ body: { group_id: groupId } });
    },
    [requestJoinGroupMutation]
  );

  const refreshGroups = useCallback(() => {
    refetchAllGroups();
    refetchUserGroups();
  }, [refetchAllGroups, refetchUserGroups]);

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
      createGroup: (formData: FormData) => {
        createGroupMutation.mutate({ body: formData });
      },
      deleteGroup: (groupId: number) => {
        deleteGroupMutation.mutate({
          query: { group_id: groupId.toString() },
          body: undefined,
        });
      },
      joinGroup: (groupId: number, userId?: number) => {
        joinGroupMutation.mutate({
          body: { group_id: groupId, user_id: userId },
        });
      },
      inviteToGroup: (groupId: number, userId: number) => {
        inviteToGroupMutation.mutate({
          body: { group_id: groupId, user_id: userId },
        });
      },
      declineGroup: (groupId: number, userId?: number) => {
        declineGroupRequestMutation.mutate({
          body: { group_id: groupId, user_id: userId },
        });
      },
      sendGroupJoinRequest,
      refreshGroups,
      isCreatingGroup: createGroupMutation.isPending,
      getGroupMembers,
    }),
    [
      allGroupsData,
      userGroupsData,
      isUserGroupsLoading,
      isUserGroupsError,
      isAllGroupsLoading,
      isAllGroupsError,
      createGroupMutation,
      deleteGroupMutation,
      joinGroupMutation,
      inviteToGroupMutation,
      declineGroupRequestMutation,
      sendGroupJoinRequest,
      refreshGroups,
      getGroupMembers,
      userGroupsError?.message,
      allGroupsError?.message,
    ]
  );

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  );
};

export default GroupsProvider;
