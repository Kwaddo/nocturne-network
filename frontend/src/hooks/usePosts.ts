import { postsClient } from "@/lib/api/clients";
import { useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Post, Comment } from "@/types/entities/posts.entity";
import { CreateCommentRequest, ReactionRequest } from "@/types/dto/posts.dto";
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
  getComments: (postId: number) => Promise<Comment[]>;
  createComment: (commentData: CreateCommentRequest) => void;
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
  });

  const posts = useMemo(() => {
    if (!infiniteData?.pages || infiniteData.pages.length === 0) return [];

    const allPosts = infiniteData.pages.flatMap((page) => {
      if (!page?.posts || !Array.isArray(page.posts)) return [];
      return page.posts;
    });

    return allPosts.filter((post) => post != null);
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

      if (post && post.id) {
        sendNotification(
          post.user_id,
          "REACTION",
          undefined,
          variables.body.id,
          undefined,
          undefined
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

  const getComments = useCallback(
    async (postId: number): Promise<Comment[]> => {
      try {
        const result = await postsClient.getComments.mutation({
          body: { post_id: postId },
        });

        if (result.status === 200) {
          return result.body as Comment[];
        } else {
          throw new Error(`Failed to fetch comments: ${result.status}`);
        }
      } catch (error) {
        console.error("Get comments error:", error);
        toast.error("Failed to fetch comments");
        return [];
      }
    },
    []
  );

  const refreshPosts = useCallback(() => {
    refetch();
  }, [refetch]);

  const values = useMemo(
    () => ({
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
      getComments,
      createComment: (commentData: CreateCommentRequest) =>
        createCommentMutation.mutateAsync({ body: commentData }),
      isCreatingPost: createPostMutation.isPending,
      isDeletingPost: deletePostMutation.isPending,
      isAddingReaction: addReactionMutation.isPending,
    }),
    [
      posts,
      isLoading,
      isFetchingNextPage,
      isError,
      error,
      hasNextPage,
      fetchNextPage,
      createPostMutation,
      deletePostMutation,
      addReactionMutation,
      createCommentMutation,
      refreshPosts,
      getComments,
    ]
  );

  return values;
};
