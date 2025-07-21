import { Post } from "../entities/posts.entity"

export interface GetProfileResponse {
    success: boolean,
    is_following: boolean,
    user_info: UserProfileInfo,
    posts: Post[],
    reacted_posts: (Post & { reaction_type: string })[],
    following_count: number,
    followers_count: number,
    account_type: string,
    message: string,
}

export interface UserProfileInfo {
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
    CurrentPassword?: string;
    NewPassword?: string;
    Nickname?: string;
    Email?: string;
    AboutMe?: string;
    Avatar?: string;
    Type?: "PUBLIC" | "PRIVATE"; 
}