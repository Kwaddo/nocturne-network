import {
  useEffect,
  useState,
  ReactNode,
  FC,
  useMemo,
  useCallback,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/api/clients";
import { AuthContext, AuthContextType } from "../contexts/AuthContext";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "@/types/dto/auth.dto";
import { User } from "@/types/entities/auth.entity";
import { getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useNavigate } from "react-router-dom";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const { handleApiError, toApiError } = useApiErrorHandler();
  const navigate = useNavigate();

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loginMutation = authClient.login.useMutation({
    onMutate: () => {
      setIsLoggingIn(true);
    },
    onSuccess: (response) => {
      const { body } = response as { body: AuthResponse };
      if (body.user) {
        setUser(body.user);
        queryClient.invalidateQueries({ queryKey: ["user"] });
        navigate("/");
        toast.success("Login successful!");
      }
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
    onSettled: () => {
      setIsLoggingIn(false);
    },
  });

  const registerMutation = authClient.register.useMutation({
    onMutate: () => {
      setIsRegistering(true);
    },
    onSuccess: (response) => {
      const { body } = response as { body: AuthResponse };
      if (body.user) {
        setUser(body.user);
        queryClient.invalidateQueries({ queryKey: ["user"] });
      }
      toast.success("Registration successful!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
    },
    onSettled: () => {
      setIsRegistering(false);
    },
  });

  const logoutMutation = authClient.logout.useMutation({
    onMutate: () => {
      setIsLoggingOut(true);
    },
    onSuccess: () => {
      setUser(null);
      queryClient.clear();
      toast.success("Logged out successfully");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body));
      setUser(null);
      queryClient.clear();
    },
    onSettled: () => {
      setIsLoggingOut(false);
    },
  });

  const initializeAuth = useCallback(async () => {
    try {
      const validateResponse = (await authClient.validate.query()) as {
        body: { valid: boolean };
      };

      if (validateResponse.body.valid) {
        const userResponse = (await authClient.me.query()) as {
          body: AuthResponse;
        };
        if (userResponse.body.success && userResponse.body.user) {
          setUser(userResponse.body.user);
        }
      }
    } catch {
      const error = toApiError({
        body: { message: "Failed to initialize auth" },
      });
      handleApiError(error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [handleApiError, toApiError]);

  useEffect(() => {
    if (!user) return;

    let isValidating = false;

    const validateSession = async () => {
      if (isValidating) return;
      isValidating = true;
      try {
        const validateResponse = await authClient.validate.query();
        const body = validateResponse.body as { valid: boolean };
        if (!body.valid) {
          setUser(null);
          toast.error("Session expired. You have been signed out.");
        }
      } catch (error) {
        handleApiError(toApiError(error));
        setUser(null);
      } finally {
        isValidating = false;
      }
    };

    const interval = setInterval(validateSession, 60000);

    return () => clearInterval(interval);
  }, [user, handleApiError, toApiError]);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<AuthResponse> => {
      const response = await loginMutation.mutateAsync({ body: credentials });
      return (response as { body: AuthResponse }).body;
    },
    [loginMutation]
  );

  const register = useCallback(
    async (
      credentials: RegisterRequest,
      avatar?: File
    ): Promise<AuthResponse> => {
      const formData = new FormData();

      formData.append("email", credentials.email);
      formData.append("password", credentials.password);
      formData.append("first_name", credentials.first_name);
      formData.append("last_name", credentials.last_name);
      formData.append("username", credentials.username);
      formData.append("nickname", credentials.nickname || "");
      formData.append("about_me", credentials.about_me || "");
      formData.append("gender", credentials.gender);

      if (credentials.date_of_birth) {
        const date = new Date(credentials.date_of_birth);
        const formattedDate = date.toISOString().split("T")[0];
        formData.append("date_of_birth", formattedDate);
      }

      if (avatar) {
        formData.append("avatar", avatar);
      }

      const response = await registerMutation.mutateAsync({ body: formData });
      return (response as { body: AuthResponse }).body;
    },
    [registerMutation]
  );

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync({ body: undefined });
  }, [logoutMutation]);

  const refreshUser = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = (await authClient.me.query()) as {
        body: AuthResponse;
      };
      const { body } = response;
      if (body.success && body.user) {
        setUser(body.user);
        queryClient.invalidateQueries({ queryKey: ["user"] });
      }
    } catch (error) {
      console.error("Error refreshing user:", error);
      toast.error("Failed to refresh user data");
      await logout();
    } finally {
      setIsRefreshing(false);
    }
  }, [logout, queryClient]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      isLoggingIn,
      isRegistering,
      isLoggingOut,
      isRefreshing,
      login,
      register,
      logout,
      refreshUser,
      initializeAuth,
    }),
    [
      user,
      login,
      register,
      logout,
      refreshUser,
      isLoggingIn,
      isLoading,
      isLoggingOut,
      isRefreshing,
      isRegistering,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
