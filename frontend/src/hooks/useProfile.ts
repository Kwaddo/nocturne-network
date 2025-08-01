import { useQuery } from "@tanstack/react-query";
import { profileClient } from "@/lib/api/clients";
import { useQueryClient } from "@tanstack/react-query";
import { Post } from "@/types/entities/posts.entity";
import {
  GetProfileResponse,
  SearchUsersResponse,
  UserProfileInfo,
} from "@/types/dto/profile.dto";
import { getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

interface UseProfileReturn {
  createdPosts: Post[] | undefined;
  reactedPosts: (Post & { reaction_type: string })[] | undefined;
  following: number | undefined;
  followers: number | undefined;
  type: string | undefined;
  isLoading: boolean;
  refreshProfileData: () => void;
  error: string | null;
  is_following: "FOLLOWING" | "PENDING" | "BLOCKED" | "REJECTED" | undefined;
  user_info: UserProfileInfo | undefined;
  message: string | undefined;
  editProfile: (data: FormData) => void;
  searchUsers: (query: string) => Promise<SearchUsersResponse>;
}

export const useProfile = (username?: string): UseProfileReturn => {
  const finalData = {} as GetProfileResponse;
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const { handleApiError, toApiError } = useApiErrorHandler();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["profile", username],
    queryFn: async () => {
      if (!username) return finalData;
      const response = await profileClient.getProfile.query({
        query: { username: username },
      });
      if (response.status !== 200) {
        throw new Error(
          getErrorMessage(error) || "Failed to fetch profile data"
        );
      }
      return response.body || finalData;
    },
    enabled: !!username,
  });

  const updateProfileMutation = profileClient.editProfile.useMutation({
    onSuccess: () => {
      refreshUser();
      toast.success("Profile edited successfully!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to edit profile");
    },
  });

  const searchUsers = async (query: string): Promise<SearchUsersResponse> => {
    if (!query) return { success: false, users: [] };
    try {
      const response = await profileClient.searchUsers.query({
        query: { q: query },
      });
      if (response.status !== 200) {
        throw new Error(
          getErrorMessage(response.body) || "Failed to search users"
        );
      }
      return response.body || { success: false, users: [] };
    } catch (err) {
      const error = err as { body: { message: string } };
      handleApiError({ ...error, headers: new Headers() });
      toast.error(getErrorMessage(error.body) || "Failed to search users");
      return { success: false, users: [] };
    }
  };

  const refreshProfileData = async () => {
    await refetch();
    queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["followingList"] });
    queryClient.invalidateQueries({ queryKey: ["followersList"] });
  };

  return {
    createdPosts: data?.posts,
    is_following: data?.is_following,
    user_info: data?.user_info,
    reactedPosts: data?.reacted_posts,
    following: data?.following_count,
    followers: data?.followers_count,
    type: data?.account_type,
    isLoading,
    refreshProfileData,
    error: error?.message || null,
    message: data?.message,
    editProfile: (data: FormData) => {
      updateProfileMutation.mutateAsync({ body: data });
    },
    searchUsers,
  };
};
