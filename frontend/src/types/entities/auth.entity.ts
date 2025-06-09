export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  nickname?: string;
  avatar?: string;
  about_me?: string;
  gender: string;
  type: "USER" | "ADMIN";
  created_at: string;
}
