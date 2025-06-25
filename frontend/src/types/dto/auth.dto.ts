import { User } from "../entities/auth.entity";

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
  user?: User;
}
