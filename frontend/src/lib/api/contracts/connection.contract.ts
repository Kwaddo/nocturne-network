import { initContract } from "@ts-rest/core";
import { z } from "zod";
import {
  FollowerListResponse,
  FollowingListResponse,
} from "@/types/dto/connection.dto";

const c = initContract();

export const connectionContract = c.router({
  toggleCloseFriend: {
    method: "POST",
    path: "/api/connections/toggle-close-friend",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  getFollowings: {
    method: "GET",
    path: "/api/connections/get-following-list",
    query: z.object({
      username: z.string(),
    }),
    responses: {
      200: c.type<FollowingListResponse>(),
    },
  },
  sendFollowRequest: {
    method: "POST",
    path: "/api/connections/add-follow-request",
    query: z.object({
      username: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  acceptFollowRequest: {
    method: "POST",
    path: "/api/connections/accept-follow-request",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  rejectFollowRequest: {
    method: "POST",
    path: "/api/connections/reject-follow-request",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  unfollow: {
    method: "DELETE",
    path: "/api/connections/unfollow",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  removeFollower: {
    method: "DELETE",
    path: "/api/connections/remove-follower",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  cancelPending: {
    method: "DELETE",
    path: "/api/connections/delete-follow-request",
    query: z.object({
      userId: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  getFollowers: {
    method: "GET",
    path: "/api/connections/get-followers",
    query: z.object({
      username: z.string(),
    }),
    responses: {
      200: c.type<FollowerListResponse>(),
    },
  },
});
