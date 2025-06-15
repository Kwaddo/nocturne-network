import axios from "axios";
import { Post, Comment } from "@/types/entities/posts.entity";
import {
  ReactionRequest,
  CreatePostRequest,
  CreateCommentRequest,
  GetCommentsRequest,
  DeletePostRequest,
  GetPostsRequest,
} from "@/types/dto/posts.dto";

const API_BASE_URL = "http://localhost:8080";

class PostsService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  constructor() {
    this.api.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  async createPost(postData: CreatePostRequest): Promise<Post> {
    try {
      const response = await this.api.post<Post>("/api/post/create", postData);
      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Create post error:", axiosError);
      throw axiosError;
    }
  }

  async getAllPosts(): Promise<Post[]> {
    try {
      const response = await this.api.get<GetPostsRequest>(
        "/api/post/get-posts"
      );
      if (response.data && response.data.posts) {
        return response.data.posts;
      }
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      const axiosError = error as Error;
      console.error("Get posts error:", axiosError);
      throw axiosError;
    }
  }

  async getComments(postId: number): Promise<Comment[]> {
    try {
      const response = await this.api.post<Comment[]>(
        "/api/post/get-comments",
        {
          post_id: postId,
        }
      );
      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Get comments error:", axiosError);
      throw axiosError;
    }
  }

  async deletePost(postId: number): Promise<void> {
    try {
      await this.api.post("/api/post/delete", {
        post_id: postId,
      });
    } catch (error) {
      const axiosError = error as Error;
      console.error("Delete post error:", axiosError);
      throw axiosError;
    }
  }

  async addReaction(reactionData: ReactionRequest): Promise<void> {
    try {
      await this.api.post("/api/post/add-reaction", reactionData);
    } catch (error) {
      const axiosError = error as Error;
      console.error("Add reaction error:", axiosError);
      throw axiosError;
    }
  }

  async createComment(commentData: CreateCommentRequest): Promise<Comment> {
    try {
      const response = await this.api.post<Comment>(
        "/api/post/comment",
        commentData
      );
      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Create comment error:", axiosError);
      throw axiosError;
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
};
export default postsService;
