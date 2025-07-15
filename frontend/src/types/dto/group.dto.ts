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

export interface CreateGroupResponse {
  group: Group;
  message: string;
  success: boolean;
}

export interface GroupPostReactionRequest {
  group_id: number;
  id: number;
  type: "post" | "comment";
  reaction: string;
}
