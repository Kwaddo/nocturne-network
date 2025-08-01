import { connectionClient } from "@/lib/api/clients";
import { getErrorMessage } from "@/lib/utils";
import { useCallback } from "react";
import { toast } from "sonner";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useQueryClient } from "@tanstack/react-query";
import { FollowingList, FollowerList } from "@/types/dto/connection.dto";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

type UseConnectionReturn = {
  followingList: FollowingList[];
  sendFollowRequest: (username: string) => void;
  acceptFollowRequest: (userId: number) => void;
  rejectFollowRequest: (userId: number) => void;
  unfollow: (userId: number) => void;
  removeFollower: (userId: number) => void;
  cancelPending: (userId: number) => void;
  isFollowingLoading: boolean;
  isFollowingError: boolean;
  followingError: unknown;
  toggleCloseFriend: (userId: number) => void;

  followersList: FollowerList[];
  isFollowersLoading: boolean;
  isFollowersError: boolean;
  followersError: unknown;

  isLoading: boolean;
  isError: boolean;
};

export const useConnection = (
  username?: string,
  userId?: number,
  type?: string
): UseConnectionReturn => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();
  const { handleApiError, toApiError } = useApiErrorHandler();
  const { data, isLoading, isError, error } =
    connectionClient.getFollowings.useQuery(["followingList", username], {
      query: { username: username || "" },
    });

  const sendFollowRequestMutation =
    connectionClient.sendFollowRequest.useMutation({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["profile", username] });
        queryClient.invalidateQueries({
          queryKey: ["followingList", username],
        });

        switch (type) {
          case "PUBLIC":
            toast.success("You are now following this user");
            sendNotification("FOLLOW", userId);
            break;
          case "PRIVATE":
            toast.info("Follow request sent, waiting for approval");
            sendNotification("FOLLOW_REQUEST", userId);
            break;
          default:
            toast.error("Unknown status");
            break;
        }
      },
      onError: (error) => {
        handleApiError(toApiError(error));
        toast.error(
          getErrorMessage(error.body) || "Failed to send follow request"
        );
      },
    });

  const acceptFollowRequestMutation =
    connectionClient.acceptFollowRequest.useMutation({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["profile", username] });
        queryClient.invalidateQueries({
          queryKey: ["followingList", username],
        });
        sendNotification("FOLLOW_ACCEPTED", userId);
        toast.success("Follow request accepted");
      },
      onError: (error) => {
        handleApiError(toApiError(error));
        toast.error(
          getErrorMessage(error.body) || "Failed to accept follow request"
        );
      },
    });

  const rejectFollowRequestMutation =
    connectionClient.rejectFollowRequest.useMutation({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["profile", username] });
        queryClient.invalidateQueries({
          queryKey: ["followingList", username],
        });
        sendNotification("FOLLOW_REJECTED", userId);
        toast.success("Follow request rejected");
      },
      onError: (error) => {
        handleApiError(toApiError(error));
        toast.error(
          getErrorMessage(error.body) || "Failed to reject follow request"
        );
      },
    });

  const unfollowMutation = connectionClient.unfollow.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", username] });
      queryClient.invalidateQueries({
        queryKey: ["followingList", username],
      });
      toast.success("You have unfollowed this user");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to unfollow user");
    },
  });

  const removeFollowerMutation = connectionClient.removeFollower.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", username] });
      queryClient.invalidateQueries({
        queryKey: ["followersList", username],
      });
      toast.success("Follower removed successfully");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to unfollow user");
    },
  });

  const cancelPendingMutation = connectionClient.cancelPending.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", username] });
      queryClient.invalidateQueries({
        queryKey: ["followingList", username],
      });
      sendNotification("UPDATE", userId);
      toast.success("Follow request cancelled");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(
        getErrorMessage(error.body) || "Failed to cancel follow request"
      );
    },
  });

  const toggleCloseFriendMutation =
    connectionClient.toggleCloseFriend.useMutation({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["followersList", username],
        });
        toast.success("Close friend status updated");
      },
      onError: (error) => {
        handleApiError(toApiError(error));
        toast.error(
          getErrorMessage(error.body) || "Failed to update close friend status"
        );
      },
    });

  const toggleCloseFriend = useCallback(
    async (userId: number) => {
      await toggleCloseFriendMutation.mutateAsync({
        query: { userId },
        body: undefined,
      });
    },
    [toggleCloseFriendMutation]
  );

  const sendFollowRequest = useCallback(
    async (username: string) => {
      await sendFollowRequestMutation.mutateAsync({
        query: { username: username },
        body: undefined,
      });
    },
    [sendFollowRequestMutation]
  );

  const acceptFollowRequest = useCallback(
    async (userId: number) => {
      await acceptFollowRequestMutation.mutateAsync({
        query: { userId: userId },
        body: undefined,
      });
    },
    [acceptFollowRequestMutation]
  );

  const rejectFollowRequest = useCallback(
    async (userId: number) => {
      await rejectFollowRequestMutation.mutateAsync({
        query: { userId: userId },
        body: undefined,
      });
    },
    [rejectFollowRequestMutation]
  );

  const unfollow = useCallback(
    async (userId: number) => {
      await unfollowMutation.mutateAsync({
        query: { userId: userId },
        body: undefined,
      });
    },
    [unfollowMutation]
  );

  const removeFollower = useCallback(
    async (userId: number) => {
      await removeFollowerMutation.mutateAsync({
        query: { userId: userId },
        body: undefined,
      });
    },
    [removeFollowerMutation]
  );

  const cancelPending = useCallback(
    async (userId: number) => {
      await cancelPendingMutation.mutateAsync({
        query: { userId: userId },
        body: undefined,
      });
    },
    [cancelPendingMutation]
  );

  const {
    data: followersData,
    isLoading: isFollowersLoading,
    isError: isFollowersError,
    error: followersError,
  } = connectionClient.getFollowers.useQuery(
    ["followersList", username ?? ""],
    { query: { username: username ?? "" } }
  );

  return {
    followingList: data?.body.following_list ?? [],
    sendFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    unfollow,
    removeFollower,
    cancelPending,
    toggleCloseFriend,
    isFollowingLoading: isLoading,
    isFollowingError: isError,
    followingError: error,
    followersList: followersData?.body.follower_list ?? [],
    isFollowersLoading,
    isFollowersError,
    followersError,
    isLoading: isLoading || isFollowersLoading,
    isError: isError || isFollowersError,
  };
};
