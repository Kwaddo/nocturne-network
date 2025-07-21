export interface NotificationObject {
  id?: number;
  type: string;
  from_user_id: number;
  from_username: string;
  message_id?: number;
  post_id?: number;
  user_id: number;
  comment_id?: number;
  group_id?: number;
  created_at: string;
  seen: boolean;
  accepted: boolean | null;
}
