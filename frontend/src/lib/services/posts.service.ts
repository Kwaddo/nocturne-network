import { Post, Comment } from "@/types/entities/posts.entity";
import {
  ReactionRequest,
  CreatePostRequest,
  CreateCommentRequest,
  GetCommentsRequest,
  DeletePostRequest,
  GetPostsRequest,
} from "@/types/dto/posts.dto";
import { initContract } from "@ts-rest/core";
import { initQueryClient } from "@ts-rest/react-query";

const API_BASE_URL = "http://localhost:8080";
const c = initContract();

export const postsContract = c.router({
  createPost: {
    method: "POST",
    path: "/api/post/create",
    body: c.type<CreatePostRequest>(),
    responses: {
      200: c.type<Post>(),
    },
  },
  getAllPosts: {
    method: "GET",
    path: "/api/post/get-posts",
    responses: {
      200: c.type<GetPostsRequest>(),
    },
  },
  getComments: {
    method: "POST",
    path: "/api/post/get-comments",
    body: c.type<GetCommentsRequest>(),
    responses: {
      200: c.type<Comment[]>(),
    },
  },
  deletePost: {
    method: "POST",
    path: "/api/post/delete",
    body: c.type<DeletePostRequest>(),
    responses: {
      200: c.type<void>(),
    },
  },
  addReaction: {
    method: "POST",
    path: "/api/post/add-reaction",
    body: c.type<ReactionRequest>(),
    responses: {
      200: c.type<void>(),
    },
  },
  createComment: {
    method: "POST",
    path: "/api/post/comment",
    body: c.type<CreateCommentRequest>(),
    responses: {
      200: c.type<Comment>(),
    },
  },
});

const postsClient = initQueryClient(postsContract, {
  baseUrl: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  credentials: "include",
});

class PostsService {
  async createPost(postData: CreatePostRequest): Promise<Post> {
    try {
      const { status, body } = (await postsClient.createPost.mutation({
        body: postData,
      })) as {
        status: number;
        body: Post;
      };

      if (status === 200) {
        return body;
      } else {
        throw new Error("Failed to create post");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }

  async getAllPosts(): Promise<Post[]> {
    try {
      const { status, body } = await postsClient.getAllPosts.query();

      if (status === 200) {
        if (body && body.posts) {
          return body.posts;
        }
        return Array.isArray(body) ? body : [];
      } else {
        throw new Error("Failed to fetch posts");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }

  async getComments(postId: number): Promise<Comment[]> {
    try {
      const { status, body } = await postsClient.getComments.mutation({
        body: { post_id: postId },
      });

      if (status === 200) {
        return body;
      } else {
        throw new Error("Failed to fetch comments");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }

  async deletePost(postId: number): Promise<void> {
    try {
      const { status } = await postsClient.deletePost.mutation({
        body: { post_id: postId },
      });

      if (status !== 200) {
        throw new Error("Failed to delete post");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }

  async addReaction(reactionData: ReactionRequest): Promise<void> {
    try {
      const { status } = await postsClient.addReaction.mutation({
        body: reactionData,
      });

      if (status !== 200) {
        throw new Error("Failed to add reaction");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }

  async createComment(commentData: CreateCommentRequest): Promise<Comment> {
    try {
      const { status, body } = (await postsClient.createComment.mutation({
        body: commentData,
      })) as {
        status: number;
        body: Comment;
      };

      if (status === 200) {
        return body;
      } else {
        throw new Error("Failed to create comment");
      }
    } catch (error) {
      const errorMessage = error as { message: string };
      throw errorMessage.message;
    }
  }
}

export const postsService = new PostsService();
export type {
  Post,
  Comment,
  ReactionRequest,
  CreatePostRequest,
  CreateCommentRequest,
  GetCommentsRequest,
  DeletePostRequest,
  GetPostsRequest,
};
export default postsService;
