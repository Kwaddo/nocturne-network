import { Post } from "../entities/posts.entity";

export interface GetPostsRequest {
  posts: Post[];
  success: boolean;
}

export interface ReactionRequest {
  id: number;
  type: "post" | "comment";
  reaction: string;
}

export interface CreatePostRequest {
  content: string;
  categories: string[];
  media?: File;
}

export interface CreateCommentRequest {
  post_id: number;
  content: string;
  media?: string;
}

export interface GetCommentsRequest {
  post_id: number;
}

export interface DeletePostQuery {
  post_id: number;
}
