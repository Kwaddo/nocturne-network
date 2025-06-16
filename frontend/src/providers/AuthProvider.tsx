import { useEffect, useState, ReactNode, FC } from "react";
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
            status: 200;
            body: { valid: boolean };
          };
          const { body } = response;
          if (body.valid) {
            const userResponse = (await authClient.me.query()) as {
              status: 200;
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

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = (await authClient.login.mutation({
      body: credentials,
    })) as {
      status: 200;
      body: AuthResponse;
    };
    const { body } = response;
    if (body.success && body.user) {
      authService.setUser(body.user);
      setUser(body.user);
    }
    return body;
  };

  const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
    const response = (await authClient.register.mutation({
      body: userData,
    })) as {
      status: 200;
      body: AuthResponse;
    };

    const { body } = response;
    if (body.success && body.user) {
      authService.setUser(body.user);
      setUser(body.user);
    }
    return body;
  };

  const logout = async () => {
    try {
      await authClient.logout.mutation({ body: undefined });
    } finally {
      authService.clearUser();
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = (await authClient.me.query()) as {
        status: 200;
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
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
