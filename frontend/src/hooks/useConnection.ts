import { connectionClient } from "@/lib/api/clients";
import { getErrorMessage } from "@/lib/utils";
import { FollowingList } from "@/types/dto/connection.dto";
import { useCallback } from "react";
import { toast } from "sonner";

type UseConnectionReturn = {
  followingList: FollowingList[];
  sendFollowRequest: (username: string) => void;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
};

export const useConnection = (
  username: string,
  type: string
): UseConnectionReturn => {
  const { data, isLoading, isError, error } =
    connectionClient.getFollowings.useQuery(["followingList", username], {
      query: { username },
    });

  const sendFollowRequestMutation =
    connectionClient.sendFollowRequest.useMutation({
      onSuccess: () => {
        switch (type) {
          case "PUBLIC":
            toast.success("You are now following this user");
            break;
          case "PRIVATE":
            toast.info("Follow request sent, waiting for approval");
            break;
          default:
            toast.error("Unknown status");
            break;
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error(getErrorMessage(error) || "Failed to send follow request");
      },
    });

  const sendFollowRequest = useCallback(
    async (username: string) => {
      await sendFollowRequestMutation.mutateAsync({
        query: { username: username },
        body: undefined,
      });
    },
    [sendFollowRequestMutation]
  );

  return {
    followingList: data?.body.following_list ?? [],
    sendFollowRequest,
    isLoading,
    isError,
    error,
  };
};
