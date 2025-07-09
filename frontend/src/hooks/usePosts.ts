import { postsClient } from "@/lib/api/clients";
import { useQueryClient, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Post, Comment } from "@/types/entities/posts.entity";
import { ReactionRequest } from "@/types/dto/posts.dto";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useMemo, useCallback } from "react";

interface UsePostsReturn {
  posts: Post[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refreshPosts: () => void;
  createPost: (formData: FormData) => void;
  deletePost: (postId: number) => void;
  addReaction: (reactionData: ReactionRequest) => void;
  useGetComments: (postId: number) => {
    comments: Comment[];
    isLoading: boolean;
    isError: boolean;
  };
  createComment: (commentData: FormData) => void;
  isCreatingPost: boolean;
  isDeletingPost: boolean;
  isAddingReaction: boolean;
}

export const usePosts = (): UsePostsReturn => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();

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
    queryKey: ["posts"],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await postsClient.getAllPosts.query({
        query: { page: pageParam.toString() },
      });
      if (response.status !== 200) {
        throw new Error(`Failed to fetch posts: ${response.status}`);
      }
      return response.body;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_next ? lastPage.pagination.current_page + 1 : undefined,
    initialPageParam: 1,
  });

  const posts = useMemo(() => {
    return infiniteData?.pages.flatMap((page) => page.posts) ?? [];
  }, [infiniteData]);

  const createPostMutation = postsClient.createPost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post created successfully!");
    },
    onError: (error) => {
      console.error("Create post error:", error);
      toast.error("Failed to create post");
    },
  });

  const deletePostMutation = postsClient.deletePost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post deleted successfully!");
    },
    onError: (error) => {
      console.error("Delete post error:", error);
      toast.error("Failed to delete post");
    },
  });

  const addReactionMutation = postsClient.addReaction.useMutation({
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });

      const post = posts.find((p) => p.id === variables.body.id);
      if (post) {
        sendNotification(
          post.user_id,
          "REACTION",
          undefined,
          post.id
        );
      }
    },
    onError: (error) => {
      console.error("Add reaction error:", error);
      toast.error("Failed to add reaction");
    },
  });

  const createCommentMutation = postsClient.createComment.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Comment created successfully!");
    },
    onError: (error) => {
      console.error("Create comment error:", error);
      toast.error("Failed to create comment");
    },
  });

  const useGetComments = (postId: number) => {
    const {
      data = [],
      isLoading,
      isError,
    } = useQuery<Comment[]>({
      queryKey: ["comments", postId],
      queryFn: async () => {
        const response = await postsClient.getComments.query({
          query: { post_id: postId },
        });
        if (response.status === 200) return response.body;
        throw new Error(`Failed to fetch comments: ${response.status}`);
      },
      enabled: !!postId,
    });

    return { comments: data, isLoading, isError };
  };

  const refreshPosts = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    posts,
    isLoading,
    isLoadingMore: isFetchingNextPage,
    error: isError ? error?.message || "Failed to fetch posts" : null,
    hasNextPage: hasNextPage || false,
    fetchNextPage,
    refreshPosts,
    createPost: (formData: FormData) => {
      createPostMutation.mutateAsync({ body: formData });
    },
    deletePost: (postId: number) =>
      deletePostMutation.mutateAsync({
        query: { post_id: postId },
        body: undefined,
      }),
    addReaction: (reactionData: ReactionRequest) =>
      addReactionMutation.mutateAsync({ body: reactionData }),
    useGetComments,
    createComment: (formData: FormData) =>
      createCommentMutation.mutateAsync({ body: formData }),
    isCreatingPost: createPostMutation.isPending,
    isDeletingPost: deletePostMutation.isPending,
    isAddingReaction: addReactionMutation.isPending,
  };
};
