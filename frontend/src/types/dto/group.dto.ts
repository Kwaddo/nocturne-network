import { Group } from "../entities/group.entity";

export interface GetGroupsResponse {
  groups: Group[];
  success: boolean;
}

export interface CreateGroupRequest {
  title: string;
  description: string;
  avatar: File | undefined;
}

export interface JoinGroupRequest {
  group_id: number;
  user_id?: number;
}

export interface CreateGroupResponse {
  group: Group;
  message: string;
  success: boolean;
}

export interface GroupReactionRequest {
  group_id: number;
  id: number;
  type: "post" | "comment";
  reaction: string;
  post_id?: number;
}

export interface GroupEventReactionRequest {
  group_id: number;
  event_id: number;
  reaction: "YES" | "NO" | "IDK";
}

export interface GroupReactionResponse {
  success: boolean;
  isRemoved: boolean;
  message: string;
}

export interface CreateGroupEventRequest {
  group_id: number;
  title: string;
  description: string;
  time: Date;
}
