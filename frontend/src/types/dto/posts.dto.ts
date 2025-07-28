import { Post } from "../entities/posts.entity";

export interface GetPostsRequest {
  posts: Post[];
  success: boolean;
  pagination: {
    current_page: number;
    total_pages: number;
    total_posts: number;
    has_next: boolean;
  };
}

export interface ReactionRequest {
  id: number;
  type: "post" | "comment";
  reaction: string;
  post_id?: number;
}

export interface ReactionResponse {
  success: boolean;
  isRemoved: boolean;
  message: string;
}

export interface CreatePostRequest {
  content: string;
  categories: string[];
  media?: File;
  type: 'PUBLIC' | 'ALMOST PRIVATE' | 'PRIVATE';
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
