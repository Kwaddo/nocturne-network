import { groupsClient } from "@/lib/api/clients";
import {
  useQueryClient,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { toast } from "sonner";
import { Post } from "@/types/entities/posts.entity";
import {
  GroupReactionRequest,
  GroupReactionResponse,
} from "@/types/dto/group.dto";
import { getErrorMessage } from "@/lib/utils";
import { useMemo, useCallback } from "react";
import { Comment } from "@/types/entities/posts.entity";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

interface UseGroupPostsReturn {
  groupPosts: Post[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refreshPosts: () => void;
  createPost: (formData: FormData) => void;
  deletePost: (userId: number) => void;
  addReaction: (reactionData: GroupReactionRequest) => void;
  useGetComments: (postId: number) => {
    comments: Comment[];
    isLoading: boolean;
    isError: boolean;
  };
  createComment: (commentData: FormData) => void;
  goToPage: (page: number) => Promise<void>;
  isCreatingPost: boolean;
  isDeletingPost: boolean;
  isAddingReaction: boolean;
  currentPage: number;
}

export const useGroupPosts = (groupId?: number): UseGroupPostsReturn => {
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
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to create post");
    },
  });

  const deletePostMutation = groupsClient.deletePost.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post deleted successfully!");
      refetch();
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to delete post");
    },
  });

  const addReactionMutation = groupsClient.addReaction.useMutation({
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });

      if (variables.body.type === "comment" && variables.body.post_id) {
        queryClient.invalidateQueries({
          queryKey: ["groupComments", groupId, variables.body.post_id],
        });
      }
      if (
        variables.body.type === "post" &&
        response &&
        response.body &&
        (response.body as GroupReactionResponse).isRemoved === false
      ) {
        const post = groupPosts.find((p) => p.id === variables.body.id);
        if (post) {
          sendNotification(
            "REACTION",
            post.user_id,
            undefined,
            post.id,
            undefined,
            groupId
          );
        }
      }
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to add reaction");
    },
  });

  const createCommentMutation = groupsClient.createComment.useMutation({
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      const formData = variables.body as FormData;
      const postIdEntry = formData.get("post_id");
      const postId = postIdEntry !== null ? Number(postIdEntry) : undefined;
      const commentIdEntry = variables.body.get("comment_id");
      const commentId =
        commentIdEntry !== null ? Number(commentIdEntry) : undefined;

      let postCreatorId: number | undefined = undefined;
      if (postId !== undefined) {
        queryClient.invalidateQueries({
          queryKey: ["groupComments", groupId, postId],
        });
        const post = groupPosts.find((p) => p.id === postId);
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
        groupId
      );
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to create comment");
    },
  });

  const goToPage = useCallback(
    async (targetPage: number) => {
      if (!groupId) return;

      if (targetPage < 1) {
        targetPage = 1;
      }

      const existingPages = infiniteData?.pages || [];
      const pageNumbers = existingPages
        .map((page) => page?.pagination?.current_page)
        .filter(Boolean);
      const maxLoadedPage = Math.max(...pageNumbers, 0);

      const latestPage = existingPages[existingPages.length - 1];
      const totalPages = latestPage?.pagination?.total_pages;

      if (totalPages && targetPage > totalPages) {
        console.warn(
          `Cannot navigate to page ${targetPage}. Total pages: ${totalPages}`
        );
        targetPage = totalPages;
      }

      if (pageNumbers.includes(targetPage)) {
        return;
      }

      if (targetPage === maxLoadedPage + 1 && hasNextPage) {
        await fetchNextPage();
        return;
      }

      if (
        targetPage > maxLoadedPage &&
        targetPage <= maxLoadedPage + 5 &&
        hasNextPage
      ) {
        let pagesNeeded = targetPage - maxLoadedPage;
        while (pagesNeeded > 0 && hasNextPage) {
          await fetchNextPage();
          pagesNeeded--;

          const updatedPages = infiniteData?.pages || [];
          const latestLoadedPage = updatedPages[updatedPages.length - 1];
          const currentTotalPages = latestLoadedPage?.pagination?.total_pages;

          if (currentTotalPages && targetPage > currentTotalPages) {
            break;
          }
        }
        return;
      }

      await queryClient.cancelQueries({ queryKey: ["groupPosts", groupId] });
      queryClient.removeQueries({ queryKey: ["groupPosts", groupId] });

      const allPages = [];
      let actualTotalPages = targetPage;

      for (let page = 1; page <= targetPage; page++) {
        try {
          const response = await groupsClient.getAllPosts.query({
            query: {
              group_id: groupId.toString(),
              page: page.toString(),
            },
          });

          if (response.status === 200) {
            const responseBody = response.body;

            if (responseBody.pagination?.total_pages) {
              actualTotalPages = responseBody.pagination.total_pages;

              if (page > actualTotalPages) {
                break;
              }
            }

            if (!responseBody.pagination) {
              responseBody.pagination = {
                has_next: page < actualTotalPages,
                current_page: page,
                total_pages: actualTotalPages,
                total_posts: responseBody.posts?.length || 0,
              };
            }

            allPages.push(responseBody);

            if (responseBody.pagination && !responseBody.pagination.has_next) {
              break;
            }
          } else {
            console.warn(`Failed to fetch page ${page}: ${response.status}`);
            break;
          }
        } catch (error) {
          console.error(`Failed to fetch page ${page}:`, error);
          break;
        }
      }

      queryClient.setQueryData(["groupPosts", groupId], {
        pages: allPages,
        pageParams: Array.from({ length: allPages.length }, (_, i) => i + 1),
      });
    },
    [queryClient, infiniteData, hasNextPage, fetchNextPage, groupId]
  );

  return {
    groupPosts,
    isLoading,
    isLoadingMore: isFetchingNextPage,
    error: isError ? error?.message || "Failed to fetch group posts" : null,
    hasNextPage: hasNextPage || false,
    fetchNextPage: async () => {
      await fetchNextPage();
    },
    refreshPosts: async () => {
      await refetch();
    },
    createPost: async (formData) => {
      await createPostMutation.mutateAsync({ body: formData });
    },
    deletePost: async (userId: number) => {
      await deletePostMutation.mutateAsync({
        query: {
          group_id: (groupId ?? 0).toString(),
          post_id: userId.toString(),
        },
        body: undefined,
      });
    },
    useGetComments: (postId: number) => {
      const { data, isLoading, isError } = useQuery<{ comments: Comment[] }>({
        queryKey: ["groupComments", groupId, postId],
        queryFn: async () => {
          const response = await groupsClient.getComments.query({
            query: { group_id: groupId ?? 0, post_id: postId },
          });
          if (response.status === 200) return { comments: response.body };
          throw new Error(`Failed to fetch comments: ${response.status}`);
        },
        enabled: !!postId && !!groupId,
      });
      const commentsArray = Object.entries(data?.comments || []);
      return {
        comments: commentsArray.map(([, comment]) => comment),
        isLoading,
        isError,
      };
    },
    createComment: async (formData: FormData) => {
      await createCommentMutation.mutateAsync({ body: formData });
    },
    addReaction: async (reactionData: GroupReactionRequest) => {
      await addReactionMutation.mutateAsync({ body: reactionData });
    },
    goToPage,
    isCreatingPost: createPostMutation.isPending,
    isDeletingPost: deletePostMutation.isPending,
    isAddingReaction: addReactionMutation.isPending,
    currentPage: infiniteData?.pages[0]?.pagination?.current_page || 1,
  };
};
