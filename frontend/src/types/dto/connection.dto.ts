export interface FollowingListResponse {
    following_list: FollowingList[];
    success: boolean;
}

export interface FollowingList {
    id: number;
    from_user_id: number;
    from_username: string;
    from_user_avatar: string;
    to_user_id: number;
    to_username: string;
    to_user_avatar: string;
    created_at: string;
    success: boolean;
    message: string;
}