import { connectionClient } from "@/lib/api/clients";
import { FollowingList } from "@/types/dto/connection.dto";

type UseConnectionReturn = {
  followingList: FollowingList[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
};

export const useConnection = (username: string): UseConnectionReturn => {
  const {
    data,
    isLoading,
    isError,
    error,
  } = connectionClient.getFollowings.useQuery(
    ["followingList", username], // Query key as first argument
    { query: { username } },
  );

  return {
    followingList: data?.body.following_list ?? [],
    isLoading,
    isError,
    error,
  };
};