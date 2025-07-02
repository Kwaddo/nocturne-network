import { useEffect, useState, ReactNode, FC, useMemo, useCallback } from "react";
import { authClient } from "@/lib/api/clients";
import { authService } from "@/lib/services/auth.service";
import { AuthContext, AuthContextType } from "../contexts/AuthContext";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "@/types/dto/auth.dto";
import { User } from "@/types/entities/auth.entity";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const response = (await authClient.validate.query()) as {
            body: { valid: boolean };
          };
          const { body } = response;
          if (body.valid) {
            const userResponse = (await authClient.me.query()) as {
              body: AuthResponse;
            };
            if (userResponse.body.success && userResponse.body.user) {
              setUser(userResponse.body.user);
            }
          } else {
            authService.clearUser();
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        authService.clearUser();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = (await authClient.login.mutation({
      body: credentials,
    })) as {
      body: AuthResponse;
    };
    const { body } = response;
    if (body.success && body.user) {
      authService.setUser(body.user);
      setUser(body.user);
    }
    return body;
  }, []);

  const register = useCallback(async (
    credentials: RegisterRequest,
    avatar?: File
  ): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const formData = new FormData();

      formData.append("email", credentials.email);
      formData.append("password", credentials.password);
      formData.append("first_name", credentials.first_name);
      formData.append("last_name", credentials.last_name);
      formData.append("username", credentials.username);
      formData.append("nickname", credentials.nickname || "");
      formData.append("about_me", credentials.about_me || "");
      formData.append("gender", credentials.gender);
      formData.append("type", credentials.type || "public");

      if (credentials.date_of_birth) {
        const date = new Date(credentials.date_of_birth);
        const formattedDate = date.toISOString().split("T")[0];
        formData.append("date_of_birth", formattedDate);
      }

      if (avatar) {
        formData.append("avatar", avatar);
      }

      const response = (await authClient.register.mutation({
        body: formData,
      })) as {
        body: AuthResponse;
      };

      if (!response.body.success) {
        throw new Error(response.body.message || "Registration failed");
      }

      return response.body;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.logout.mutation({ body: undefined });
    } finally {
      authService.clearUser();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = (await authClient.me.query()) as {
        body: AuthResponse;
      };
      const { body } = response;
      if (body.success && body.user) {
        setUser(body.user);
      }
    } catch (error) {
      console.error("Error refreshing user:", error);
      logout();
    }
  }, [logout]);

  const value = useMemo<AuthContextType>(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  }), [user, isLoading, login, register, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
