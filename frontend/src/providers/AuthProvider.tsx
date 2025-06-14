<<<<<<< HEAD
import { useEffect, useState, ReactNode, FC } from "react";
import {
  loginService,
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "../lib/services/login.service";
import { AuthContext, AuthContextType } from "../contexts/AuthContext";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const wasAuthenticated = loginService.isAuthenticated();

        if (wasAuthenticated) {
          const isValid = await loginService.validateSession();

          if (isValid) {
            const currentUser = await loginService.getCurrentUserFromServer();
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

    initializeAuth();
  }, []);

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

  const logout = async () => {
    await loginService.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const currentUser = await loginService.getCurrentUserFromServer();
      setUser(currentUser);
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
=======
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
    const initializeAuth = async () => {
      try {
        const wasAuthenticated = loginService.isAuthenticated();

        if (wasAuthenticated) {
          const isValid = await loginService.validateSession();

          if (isValid) {
            const currentUser = await loginService.getCurrentUserFromServer();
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

    initializeAuth();
  }, []);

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

  const logout = async () => {
    await loginService.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const currentUser = await loginService.getCurrentUserFromServer();
      setUser(currentUser);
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
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api
