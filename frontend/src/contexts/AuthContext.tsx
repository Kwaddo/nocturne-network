import { createContext, useContext } from "react";
import { User } from "@/types/entities/auth.entity";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "@/types/dto/auth.dto";

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isLoggingIn: boolean;
  isRegistering: boolean;
  isLoggingOut: boolean;
  isRefreshing: boolean;
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (
    credentials: RegisterRequest,
    avatar?: File
  ) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
