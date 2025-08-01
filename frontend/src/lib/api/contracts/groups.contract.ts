import { initContract } from "@ts-rest/core";
import { z } from "zod";
import {
  CreateGroupResponse,
  GetGroupsResponse,
  GroupReactionRequest,
  JoinGroupRequest,
  CreateGroupEventRequest,
  GroupEventReactionRequest,
} from "@/types/dto/group.dto";
import { GroupMember, GroupEvent } from "@/types/entities/group.entity";
import { Post, Comment } from "@/types/entities/posts.entity";
import { GetPostsRequest } from "@/types/dto/posts.dto";

const c = initContract();

export const groupsContract = c.router({
  getAllGroups: {
    method: "GET",
    path: "/api/group/get",
    responses: {
      200: c.type<GetGroupsResponse>(),
    },
  },
  getUserGroups: {
    method: "GET",
    path: "/api/group/my-groups",
    responses: {
      200: c.type<GetGroupsResponse>(),
    },
  },
  createGroup: {
    method: "POST",
    path: "/api/group/create",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<CreateGroupResponse>(),
    },
  },
  deleteGroup: {
    method: "DELETE",
    path: "/api/group/delete",
    query: z.object({
      group_id: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  getMembers: {
    method: "GET",
    path: "/api/group/get-members",
    query: z.object({
      group_id: z.string(),
    }),
    responses: {
      200: c.type<{
        members: GroupMember[];
      }>(),
    },
  },
  requestJoinGroup: {
    method: "POST",
    path: "/api/group/request-join",
    body: c.type<{ group_id: number }>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  declineJoinGroup: {
    method: "POST",
    path: "/api/group/decline-invite",
    body: c.type<{ group_id: number; user_id?: number }>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  inviteToGroup: {
    method: "POST",
    path: "/api/group/invite",
    body: c.type<{ group_id: number; user_id: number }>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  joinGroup: {
    method: "POST",
    path: "/api/group/join-group",
    body: c.type<JoinGroupRequest>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  getAllPosts: {
    method: "GET",
    path: "/api/group/post/get",
    query: z.object({
      group_id: z.string(),
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetPostsRequest>(),
    },
  },
  getComments: {
    method: "GET",
    path: "/api/group/post/get-comments",
    query: z.object({
      group_id: z.number(),
      post_id: z.number(),
    }),
    responses: {
      200: c.type<Comment[]>(),
    },
  },
  createComment: {
    method: "POST",
    path: "/api/group/post/comment",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<Comment>(),
    },
  },
  createPost: {
    method: "POST",
    path: "/api/group/post/create",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<Post>(),
    },
  },
  deletePost: {
    method: "DELETE",
    path: "/api/group/post/delete",
    query: z.object({
      group_id: z.string(),
      post_id: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  addReaction: {
    method: "POST",
    path: "/api/group/post/add-reaction",
    body: c.type<GroupReactionRequest>(),
    responses: {
      200: c.type<void>(),
    },
  },
  getEvents: {
    method: "GET",
    path: "/api/group/events/get",
    query: z.object({
      group_id: z.string(),
    }),
    responses: {
      200: c.type<{
        events: GroupEvent[];
      }>(),
    },
  },
  createEvent: {
    method: "POST",
    path: "/api/group/events/create",
    body: c.type<CreateGroupEventRequest>(),
    responses: {
      200: c.type<void>(),
    },
  },
  deleteEvent: {
    method: "DELETE",
    path: "/api/group/events/delete",
    query: z.object({
      event_id: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  reactToEvent: {
    method: "POST",
    path: "/api/group/events/reaction",
    body: c.type<GroupEventReactionRequest>(),
    responses: {
      200: c.type<void>(),
    },
  },
  leave: {
    method: "DELETE",
    path: "/api/group/leave",
    query: z.object({
      group_id: z.number(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
});
