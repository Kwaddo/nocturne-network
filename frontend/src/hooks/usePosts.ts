import { postsClient } from "@/lib/api/clients";
import {
  useQueryClient,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { Post, Comment } from "@/types/entities/posts.entity";
import { ReactionRequest, ReactionResponse } from "@/types/dto/posts.dto";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useMemo, useCallback } from "react";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { getErrorMessage } from "@/lib/utils";

interface UsePostsReturn {
  posts: Post[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refreshPosts: () => void;
  createPost: (formData: FormData) => Promise<Post>;
  deletePost: (postId: number) => Promise<void>;
  addReaction: (reactionData: ReactionRequest) => Promise<void>;
  useGetComments: (postId: number) => {
    comments: Comment[];
    isLoading: boolean;
    isError: boolean;
  };
  createComment: (commentData: FormData) => Promise<void>;
  isCreatingPost: boolean;
  isDeletingPost: boolean;
  isAddingReaction: boolean;
}

export const usePosts = (): UsePostsReturn => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();
  const { handleApiError, toApiError } = useApiErrorHandler();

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
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Post created successfully!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error("Failed to create post");
    },
  });

  const deletePostMutation = postsClient.deletePost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Post deleted successfully!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to delete post");
    },
  });

  const addReactionMutation = postsClient.addReaction.useMutation({
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });

      if (variables.body.type === "comment" && variables.body.post_id) {
        queryClient.invalidateQueries({
          queryKey: ["comments", variables.body.post_id],
        });
      }
      if (
        variables.body.type === "post" &&
        response &&
        response.body &&
        (response.body as ReactionResponse).isRemoved === false
      ) {
        const post = posts.find((p) => p.id === variables.body.id);
        if (post) {
          sendNotification("REACTION", post.user_id, undefined, post.id);
        }
      }
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error("Failed to add reaction");
    },
  });

  const createCommentMutation = postsClient.createComment.useMutation({
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      const formData = variables.body as FormData;
      const postIdEntry = formData.get("post_id");
      const postId = postIdEntry !== null ? Number(postIdEntry) : undefined;
      const commentIdEntry = variables.body.get("comment_id");
      const commentId =
        commentIdEntry !== null ? Number(commentIdEntry) : undefined;

      let postCreatorId: number | undefined = undefined;
      if (postId !== undefined) {
        queryClient.invalidateQueries({
          queryKey: ["comments", postId],
        });
        const post = posts.find((p) => p.id === postId);
        if (post) {
          postCreatorId = post.user_id;
        }
      }

      sendNotification(
        "COMMENT",
        postCreatorId,
        undefined,
        postId,
        commentId,
        undefined
      );
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(
        (error as { body: { message: string } }).body.message ||
          "Failed to create comment"
      );
    },
  });

  const useGetComments = (postId: number) => {
    const { data, isLoading, isError } = useQuery<{ comments: Comment[] }>({
      queryKey: ["comments", postId],
      queryFn: async () => {
        const response = await postsClient.getComments.query({
          query: { post_id: postId },
        });
        if (response.status === 200) return { comments: response.body };
        throw new Error(`Failed to fetch comments: ${response.status}`);
      },
      enabled: !!postId,
    });
    const commentsArray = Object.entries(data?.comments || []);
    return {
      comments: commentsArray.map(([, comment]) => comment),
      isLoading,
      isError,
    };
  };

  const refreshPosts = useCallback(() => {
    refetch();
  }, [refetch]);

  const createPost = useCallback(
    async (formData: FormData): Promise<Post> => {
      const response = await createPostMutation.mutateAsync({ body: formData });
      return (response as { body: Post }).body;
    },
    [createPostMutation]
  );

  const deletePost = useCallback(
    async (postId: number): Promise<void> => {
      await deletePostMutation.mutateAsync({
        query: { post_id: postId },
        body: undefined,
      });
    },
    [deletePostMutation]
  );

  const addReaction = useCallback(
    async (reactionData: ReactionRequest): Promise<void> => {
      await addReactionMutation.mutateAsync({ body: reactionData });
    },
    [addReactionMutation]
  );

  const createComment = useCallback(
    async (formData: FormData): Promise<void> => {
      await createCommentMutation.mutateAsync({ body: formData });
    },
    [createCommentMutation]
  );

  const values = useMemo(
    () => ({
      posts,
      isLoading,
      isLoadingMore: isFetchingNextPage,
      error: isError ? error?.message || "Failed to fetch posts" : null,
      hasNextPage: hasNextPage || false,
      fetchNextPage,
      refreshPosts,
      createPost,
      deletePost,
      addReaction,
      useGetComments,
      createComment,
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
      refreshPosts,
      createPost,
      deletePost,
      addReaction,
      createComment,
      createPostMutation.isPending,
      deletePostMutation.isPending,
      addReactionMutation.isPending,
    ]
  );
  return values;
};
