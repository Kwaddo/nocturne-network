import { initContract } from "@ts-rest/core";
import { Post, Comment } from "@/types/entities/posts.entity";
import { z } from "zod";
import {
  ReactionRequest,
  GetPostsRequest,
  DeletePostQuery,
} from "@/types/dto/posts.dto";
import { LoginRequest, AuthResponse } from "@/types/dto/auth.dto";
import {
  GetMessagesRequest,
  GetGroupMessagesRequest,
} from "@/types/dto/chat.dto";
import {
  CreateGroupResponse,
  GetGroupsResponse,
  GroupReactionRequest,
  JoinGroupRequest,
  CreateGroupEventRequest,
  GroupEventReactionRequest,
} from "@/types/dto/group.dto";
import { GetNotificationsResponse } from "@/types/dto/notification.dto";
import { GroupMember, GroupEvent } from "@/types/entities/group.entity";
import {
  EditProfileRequest,
  GetProfileResponse,
  SearchUsersResponse,
} from "@/types/dto/profile.dto";
import {
  FollowerListResponse,
  FollowingListResponse,
} from "@/types/dto/connection.dto";

const c = initContract();

export const authContract = c.router({
  login: {
    method: "POST",
    path: "/api/auth/login",
    contentType: "application/json",
    body: c.type<LoginRequest>(),
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
  register: {
    method: "POST",
    path: "/api/auth/register",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
  logout: {
    method: "POST",
    path: "/api/auth/logout",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  validate: {
    method: "GET",
    path: "/api/auth/validate",
    responses: {
      200: c.type<{ valid: boolean }>(),
    },
  },
  me: {
    method: "GET",
    path: "/api/auth/me",
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
});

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

export const chatContract = c.router({
  getAllMessages: {
    method: "GET",
    path: "/api/chat/get-all-messages",
    query: z.object({
      user_id: z.string(),
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetMessagesRequest>(),
    },
  },
  getGroupChatMessages: {
    method: "GET",
    path: "/api/group/chat/get-all-messages",
    query: z.object({
      group_id: z.string(),
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetGroupMessagesRequest>(),
    },
  },
});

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
});

export const notificationContract = c.router({
  getNotifications: {
    method: "GET",
    path: "/api/notifications/get",
    responses: {
      200: c.type<GetNotificationsResponse>(),
    },
  },
  deleteNotification: {
    method: "DELETE",
    path: "/api/notifications/delete",
    query: z.object({
      notification_id: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  deleteAllNotifications: {
    method: "DELETE",
    path: "/api/notifications/delete-all",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  markAllAsSeen: {
    method: "POST",
    path: "/api/notifications/mark-all-as-seen",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
});

export const profileContract = c.router({
  getProfile: {
    method: "GET",
    path: "/api/profile",
    query: z.object({
      username: z.string(),
    }),
    responses: {
      200: c.type<GetProfileResponse>(),
    },
  },
  editProfile: {
    method: "POST",
    path: "/api/profile/edit",
    body: c.type<EditProfileRequest>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  searchUsers: {
    method: "GET",
    path: "/api/profile/search",
    query: z.object({
      q: z.string(),
    }),
    responses: {
      200: c.type<SearchUsersResponse>(),
    },
  },
});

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
