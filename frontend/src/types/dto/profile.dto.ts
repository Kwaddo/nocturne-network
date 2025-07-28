import { Post } from "../entities/posts.entity";
import { SearchedUser } from "../entities/profile.entity";

export interface GetProfileResponse {
  success: boolean;
  is_following: "FOLLOWING" | "PENDING" | "BLOCKED" | "REJECTED";
  user_info: UserProfileInfo;
  posts: Post[];
  reacted_posts: (Post & { reaction_type: string })[];
  following_count: number;
  followers_count: number;
  account_type: string;
  message: string;
}

export interface UserProfileInfo {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  nickname?: string;
  avatar?: string;
  about_me?: string;
  date_of_birth: Date;
  type: "PUBLIC" | "PRIVATE";
  created_at: string;
}

export interface EditProfileRequest {
  current_password?: string;
  new_password?: string;
  nickname?: string;
  email?: string;
  about_me?: string;
  avatar?: File | string;
  type?: "PUBLIC" | "PRIVATE";
}

export interface SearchUsersResponse {
  success: boolean;
  users: SearchedUser[];
}
