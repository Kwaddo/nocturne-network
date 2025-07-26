import { connectionClient } from "@/lib/api/clients";
import { FollowingList, FollowerList } from "@/types/dto/connection.dto";

type UseConnectionReturn = {
  // Following data
  followingList: FollowingList[];
  isFollowingLoading: boolean;
  isFollowingError: boolean;
  followingError: unknown;
  
  // Followers data
  followersList: FollowerList[];
  isFollowersLoading: boolean;
  isFollowersError: boolean;
  followersError: unknown;
  
  // Combined status (optional)
  isLoading: boolean;
  isError: boolean;
};

export const useConnection = (username: string): UseConnectionReturn => {
  // Get followings data
  const {
    data: followingData,
    isLoading: isFollowingLoading,
    isError: isFollowingError,
    error: followingError,
  } = connectionClient.getFollowings.useQuery(
    ["followingList", username],
    { query: { username } }
  );

  // Get followers data
  const {
    data: followersData,
    isLoading: isFollowersLoading,
    isError: isFollowersError,
    error: followersError,
  } = connectionClient.getFollowers.useQuery(
    ["followersList", username],
    { query: { username } }
  );

  return {
    // Following data
    followingList: followingData?.body.following_list ?? [],
    isFollowingLoading,
    isFollowingError,
    followingError,
    
    // Followers data
    followersList: followersData?.body.follower_list ?? [], // Using correct field name
    isFollowersLoading,
    isFollowersError,
    followersError,
    
    // Combined statuses (convenience fields)
    isLoading: isFollowingLoading || isFollowersLoading,
    isError: isFollowingError || isFollowersError,
  };
};