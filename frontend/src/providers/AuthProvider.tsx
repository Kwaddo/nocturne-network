import { useEffect, useState, ReactNode, FC } from "react";
import {
  loginService,
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "../utils/services/login.service";
import { AuthContext, AuthContextType } from "../contexts/AuthContext";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const token = loginService.getToken();
      if (token) {
        const isValid = await loginService.validateToken();
        if (isValid) {
          const currentUser = loginService.getCurrentUser();
          setUser(currentUser);
        } else {
          loginService.logout();
        }
      }
    } catch (error) {
      console.error("Auth initialization error:", error);
      loginService.logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      const response = await loginService.login(credentials);

      if (response.success && response.user) {
        setUser(response.user);
      }

      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      const response = await loginService.register(userData);

      if (response.success && response.user) {
        setUser(response.user);
      }

      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    loginService.logout();
    setUser(null);
  };

  const refreshUser = () => {
    const currentUser = loginService.getCurrentUser();
    setUser(currentUser);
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
