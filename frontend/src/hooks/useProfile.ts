import { useQuery, useQueryClient } from "@tanstack/react-query";
import { profileClient } from "@/lib/api/clients";
import { Post } from "@/types/entities/posts.entity";
import {
    GetProfileResponse,
    UserProfileInfo,
} from "@/types/dto/profile.dto";
import { getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface UseProfileReturn {
    createdPosts: Post[] | undefined;
    reactedPosts: (Post & { reaction_type: string })[] | undefined;
    following: number | undefined;
    followers: number | undefined;
    type: string | undefined;
    isLoading: boolean;
    refreshProfileData: () => void;
    error: string | null;
    is_following: boolean | undefined;
    user_info: UserProfileInfo | undefined;
    message: string | undefined;

    // Edit Profile
    editProfile: (data: FormData) => void;
}

export const useProfile = (username?: string): UseProfileReturn => {
    const finalData = {} as GetProfileResponse;
    const { refreshUser } = useAuth()

    const {
        data,
        isLoading,
        isError,
        error,
        refetch: refreshProfileData,
    } = useQuery({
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
        staleTime: 5 * 60 * 1000, // Optional: prevent rapid re-fetching
    });



    const updateProfileMutation = profileClient.editProfile.useMutation({
        onSuccess: () => {
            refreshUser();
            toast.success("Profile edited successfully!");
        },
        onError: (error) => {
            console.error("Edit profile error:", error);
            toast.error("Failed to edit profile");
        },
    });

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
        error: isError ? error?.message || "Failed to fetch profile data" : null,
        message: data?.message,
        editProfile: (data: FormData) => {
            updateProfileMutation.mutateAsync({ body: data });
        },
    };
};
