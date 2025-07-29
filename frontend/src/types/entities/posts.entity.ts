export interface Post {
  id: number;
  user_id: number;
  username: string;
  avatar?: string;
  content: string;
  comment_count: number;
  categories: string[];
  media: string;
  reactions: Record<string, number>;
  created_at: string;
  type: 'PUBLIC' | 'ALMOST PRIVATE' | 'PRIVATE'
}

export interface Comment {
  id: number;
  post_id: number;
  user_id: number;
  avatar: string;
  username: string;
  content: string;
  created_at: string;
  media?: string;
  reactions: Record<string, number>;
}
