import { initContract } from "@ts-rest/core";
import { Post, Comment } from "@/types/entities/posts.entity";
import { z } from "zod";
import {
  ReactionRequest,
  GetPostsRequest,
  DeletePostQuery,
} from "@/types/dto/posts.dto";

const c = initContract();

export const postsContract = c.router({
  getAllPosts: {
    method: "GET",
    path: "/api/post/get-posts",
    query: z.object({
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetPostsRequest>(),
    },
  },
  createPost: {
    method: "POST",
    path: "/api/post/create",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<Post>(),
    },
  },
  deletePost: {
    method: "DELETE",
    path: "/api/post/delete",
    query: c.type<DeletePostQuery>(),
    body: c.type<void>(),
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
  getComments: {
    method: "GET",
    path: "/api/post/get-comments",
    query: z.object({
      post_id: z.number(),
    }),
    responses: {
      200: c.type<Comment[]>(),
    },
  },
  createComment: {
    method: "POST",
    path: "/api/post/comment",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<Comment>(),
    },
  },
});