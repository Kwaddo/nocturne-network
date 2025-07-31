export interface Group {
  id: number;
  leader_id: number;
  title: string;
  description?: string;
  avatar?: string;
  created_at: string;
}

export interface GroupMember {
  id: number;
  username: string;
  avatar?: string;
  is_leader: boolean;
  joined_at: string;
}

export interface GroupEvent {
  id: number;
  user_id: number;
  group_id: number;
  title: string;
  description: string;
  time: string;
  created_at: string;
  reactions: Record<string, number>;
  viewer_reaction?: string;
}

export interface GroupEventReaction {
  id: number;
  user_id: number;
  event_id: number;
  reaction: string;
  created_at: string;
}
