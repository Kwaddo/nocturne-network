export interface FollowingListResponse {
    following_list: FollowingList[];
    success: boolean;
}

export interface FollowerListResponse {
    follower_list: FollowerList[];
    success: boolean;
}

export interface FollowingList {
    success: boolean;
    id: number;
    to_user_id: number;
    to_username: string;
    to_user_avatar: string;
    created_at: string;
}

export interface FollowerList {
    success: boolean;
    id: number;
    from_user_id: number;
    from_username: string;
    from_user_avatar: string;
    created_at: string;
    is_close_friend: boolean;
}