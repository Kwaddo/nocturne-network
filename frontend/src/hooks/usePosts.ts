import { postsClient } from "@/lib/api/clients";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Post, Comment } from "@/types/entities/posts.entity";
import { CreateCommentRequest, ReactionRequest } from "@/types/dto/posts.dto";

interface UsePostsReturn {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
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

  const {
    data: postsData,
    isLoading,
    error,
    refetch,
  } = postsClient.getAllPosts.useQuery(["posts"], {});

  const posts = postsData?.body?.posts || [];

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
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

  const getComments = async (postId: number): Promise<Comment[]> => {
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
  };

  const refreshPosts = () => {
    refetch();
  };

  return {
    posts,
    isLoading,
    error: (error?.body as string) || null,
    refreshPosts,
    createPost: (formData) => {
      createPostMutation.mutate({ body: formData });
    },
    deletePost: (postId: number) =>
      deletePostMutation.mutate({
        query: { post_id: postId },
        body: undefined,
      }),
    addReaction: (reactionData: ReactionRequest) =>
      addReactionMutation.mutate({ body: reactionData }),
    getComments,
    createComment: (commentData: CreateCommentRequest) =>
      createCommentMutation.mutate({ body: commentData }),
    isCreatingPost: createPostMutation.isPending,
    isDeletingPost: deletePostMutation.isPending,
    isAddingReaction: addReactionMutation.isPending,
  };
};
