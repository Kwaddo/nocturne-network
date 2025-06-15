import { useState, useEffect, useCallback } from "react";
import { postsService } from "@/lib/services/posts.service";
import { Post, Comment } from "@/types/entities/posts.entity";
import {
  CreatePostRequest,
  CreateCommentRequest,
  ReactionRequest,
} from "@/types/dto/posts.dto";
import { toast } from "sonner";

interface UsePostsReturn {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  refreshPosts: () => Promise<void>;
  createPost: (postData: CreatePostRequest) => Promise<boolean>;
  deletePost: (postId: number) => Promise<boolean>;
  addReaction: (reactionData: ReactionRequest) => Promise<boolean>;
  getComments: (postId: number) => Promise<Comment[]>;
  createComment: (commentData: CreateCommentRequest) => Promise<boolean>;
}

export const usePosts = (): UsePostsReturn => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedPosts = await postsService.getAllPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch posts";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createPost = useCallback(
    async (postData: CreatePostRequest): Promise<boolean> => {
      try {
        const newPost = await postsService.createPost(postData);
        setPosts((prev) => [newPost, ...prev]);
        toast.success("Post created successfully!");
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create post";
        toast.error(errorMessage);
        return false;
      }
    },
    []
  );

  const deletePost = useCallback(async (postId: number): Promise<boolean> => {
    try {
      await postsService.deletePost(postId);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      toast.success("Post deleted successfully!");
      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete post";
      toast.error(errorMessage);
      return false;
    }
  }, []);

  const addReaction = useCallback(
    async (reactionData: ReactionRequest): Promise<boolean> => {
      try {
        await postsService.addReaction(reactionData);

        setPosts((prev) =>
          prev.map((post) => {
            if (post.id === reactionData.id && reactionData.type === "post") {
              return {
                ...post,
                reactions: {
                  ...post.reactions,
                  [reactionData.reaction]:
                    (post.reactions[reactionData.reaction] || 0) + 1,
                },
              };
            }
            return post;
          })
        );

        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to add reaction";
        toast.error(errorMessage);
        return false;
      }
    },
    []
  );

  const getComments = useCallback(
    async (postId: number): Promise<Comment[]> => {
      try {
        const comments = await postsService.getComments(postId);
        return comments;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch comments";
        toast.error(errorMessage);
        return [];
      }
    },
    []
  );

  const createComment = useCallback(
    async (commentData: CreateCommentRequest): Promise<boolean> => {
      try {
        await postsService.createComment(commentData);

        setPosts((prev) =>
          prev.map((post) => {
            if (post.id === commentData.post_id) {
              return {
                ...post,
                comment_count: post.comment_count + 1,
              };
            }
            return post;
          })
        );

        toast.success("Comment added successfully!");
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create comment";
        toast.error(errorMessage);
        return false;
      }
    },
    []
  );

  useEffect(() => {
    refreshPosts();
  }, [refreshPosts]);

  return {
    posts,
    isLoading,
    error,
    refreshPosts,
    createPost,
    deletePost,
    addReaction,
    getComments,
    createComment,
  };
};
