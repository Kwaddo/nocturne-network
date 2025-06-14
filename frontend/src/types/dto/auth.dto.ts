export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  username: string;
  nickname?: string;
  gender: string;
  about_me?: string;
  avatar?: string;
  type?: "USER" | "ADMIN";
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    username: string;
    nickname?: string;
    avatar?: string;
    gender: string;
    date_of_birth: Date;
    about_me?: string;
    type: "USER" | "ADMIN";
    created_at: string;
  };
  token?: string;
}
