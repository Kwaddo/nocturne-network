import { groupsClient } from "@/lib/api/clients";
import { useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Post } from "@/types/entities/posts.entity";
import { getErrorMessage } from "@/lib/utils";
import { useMemo } from "react";

interface UseGroupPostsReturn {
  groupPosts: Post[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refreshPosts: () => void;
  createPost: (formData: FormData) => void;
  deletePost: (groupId: number, userId: number) => void;
  isCreatingPost: boolean;
  isDeletingPost: boolean;
}

export const useGroupPosts = (groupId?: number): UseGroupPostsReturn => {
  const queryClient = useQueryClient();

  const {
    data: infiniteData,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["groupPosts", groupId],
    queryFn: async ({ pageParam = 1 }) => {
      if (!groupId)
        return {
          posts: [],
          pagination: {
            has_next: false,
            current_page: 1,
            total_pages: 1,
            total_posts: 0,
          },
        };

      const response = await groupsClient.getAllPosts.query({
        query: {
          group_id: groupId.toString(),
          page: pageParam.toString(),
        },
      });

      if (response.status !== 200) {
        throw new Error(`Failed to fetch group posts: ${response.status}`);
      }

      const responseBody = response.body;
      if (!responseBody.pagination) {
        responseBody.pagination = {
          has_next: false,
          current_page: pageParam,
          total_pages: 1,
          total_posts: responseBody.posts?.length || 0,
        };
      }

      return responseBody;
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage.pagination) {
        return undefined;
      }

      return lastPage.pagination.has_next
        ? lastPage.pagination.current_page + 1
        : undefined;
    },
    initialPageParam: 1,
    enabled: !!groupId,
  });

  const groupPosts = useMemo(() => {
    if (!infiniteData?.pages || infiniteData.pages.length === 0) return [];

    const allPosts = infiniteData.pages.flatMap((page) => {
      if (!page?.posts || !Array.isArray(page.posts)) return [];
      return page.posts;
    });

    return allPosts.filter((post) => post != null);
  }, [infiniteData]);

  const createPostMutation = groupsClient.createPost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post created successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error.body));
    },
  });

  const deletePostMutation = groupsClient.deletePost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post deleted successfully!");
      refetch();
    },
    onError: (error) => {
      console.error("Delete post error:", error);
      toast.error("Failed to delete post");
    },
  });

  return {
    groupPosts,
    isLoading,
    isLoadingMore: isFetchingNextPage,
    error: isError ? error?.message || "Failed to fetch group posts" : null,
    hasNextPage: hasNextPage || false,
    fetchNextPage,
    refreshPosts: refetch,
    createPost: (formData) => {
      createPostMutation.mutate({ body: formData });
    },
    deletePost: (groupId, userId) => {
      deletePostMutation.mutate({
        query: { group_id: groupId.toString(), post_id: userId.toString() },
        body: undefined,
      });
    },
    isCreatingPost: createPostMutation.isPending,
    isDeletingPost: deletePostMutation.isPending,
  };
};
