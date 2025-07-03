import { Group } from "../entities/group.entity";

export interface GetAllGroupsResponse {
  groups: Group[];
  success: boolean;
}
