<<<<<<< HEAD:frontend/src/lib/services/login.service.ts
import axios from "axios";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "@/types/dto/auth.dto";
import { User } from "@/types/entities/auth.entity";

const API_BASE_URL = "http://localhost:8080";

class LoginService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  private validationPromise: Promise<boolean> | null = null;

  constructor() {
    this.api.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        const isAuthEndpoint =
          error.config?.url?.includes("/auth/login") ||
          error.config?.url?.includes("/auth/register");

        if (error.response?.status === 401 && !isAuthEndpoint) {
          this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.api.post<AuthResponse>(
        "/api/auth/login",
        credentials
      );

      if (response.data.success && response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        localStorage.setItem("isAuthenticated", "true");
      } else {
        throw new Error(response.data.message);
      }

      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Login error:", axiosError);
      throw axiosError;
    }
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const requestData = {
        email: userData.email,
        password: userData.password,
        first_name: userData.first_name,
        last_name: userData.last_name,
        date_of_birth: userData.date_of_birth,
        username: userData.username,
        nickname: userData.nickname || "",
        about_me: userData.about_me || "",
        avatar: userData.avatar || "",
        gender: userData.gender,
        type: userData.type || "USER",
        created_at: new Date().toISOString(),
      };

      console.log("Sending registration data:", requestData);

      const response = await this.api.post<AuthResponse>(
        "/api/auth/register",
        requestData
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Registration error:", axiosError);
      throw axiosError;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");
    }
  }

  async validateSession(): Promise<boolean> {
    if (this.validationPromise) {
      return this.validationPromise;
    }

    this.validationPromise = this._performValidation();

    try {
      const result = await this.validationPromise;
      return result;
    } finally {
      this.validationPromise = null;
    }
  }

  private async _performValidation(): Promise<boolean> {
    try {
      const response = await this.api.get("/api/auth/validate");
      return response.data.valid;
    } catch {
      return false;
    }
  }

  async getCurrentUserFromServer(): Promise<User | null> {
    try {
      const response = await this.api.get("/api/auth/me");
      if (response.data.success && response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Error fetching current user:", error);
      return null;
    }
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error("Error parsing user data:", error);
        return null;
      }
    }
    return null;
  }

  isAuthenticated(): boolean {
    return localStorage.getItem("isAuthenticated") === "true";
  }

  async refreshUserData(): Promise<void> {
    const freshUser = await this.getCurrentUserFromServer();
    if (!freshUser) {
      this.logout();
    }
  }
}

export const loginService = new LoginService();
export type { LoginRequest, RegisterRequest, AuthResponse, User };
export default loginService;
=======
import axios from "axios";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "../../types/dto/auth.dto";
import { User } from "../../types/entities/auth.entity";

const API_BASE_URL = "http://localhost:8080";

class LoginService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  private validationPromise: Promise<boolean> | null = null;

  constructor() {
    this.api.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        const isAuthEndpoint =
          error.config?.url?.includes("/auth/login") ||
          error.config?.url?.includes("/auth/register");

        if (error.response?.status === 401 && !isAuthEndpoint) {
          this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.api.post<AuthResponse>(
        "/api/auth/login",
        credentials
      );

      if (response.data.success && response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        localStorage.setItem("isAuthenticated", "true");
      } else {
        throw new Error(response.data.message);
      }

      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Login error:", axiosError);
      throw axiosError;
    }
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const requestData = {
        email: userData.email,
        password: userData.password,
        first_name: userData.first_name,
        last_name: userData.last_name,
        date_of_birth: userData.date_of_birth,
        username: userData.username,
        nickname: userData.nickname || "",
        about_me: userData.about_me || "",
        avatar: userData.avatar || "",
        gender: userData.gender,
        type: userData.type || "USER",
        created_at: new Date().toISOString(),
      };

      console.log("Sending registration data:", requestData);

      const response = await this.api.post<AuthResponse>(
        "/api/auth/register",
        requestData
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      return response.data;
    } catch (error) {
      const axiosError = error as Error;
      console.error("Registration error:", axiosError);
      throw axiosError;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");
    }
  }

  async validateSession(): Promise<boolean> {
    if (this.validationPromise) {
      return this.validationPromise;
    }

    this.validationPromise = this._performValidation();

    try {
      const result = await this.validationPromise;
      return result;
    } finally {
      this.validationPromise = null;
    }
  }

  private async _performValidation(): Promise<boolean> {
    try {
      const response = await this.api.get("/api/auth/validate");
      return response.data.valid;
    } catch {
      return false;
    }
  }

  async getCurrentUserFromServer(): Promise<User | null> {
    try {
      const response = await this.api.get("/api/auth/me");
      if (response.data.success && response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Error fetching current user:", error);
      return null;
    }
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error("Error parsing user data:", error);
        return null;
      }
    }
    return null;
  }

  isAuthenticated(): boolean {
    return localStorage.getItem("isAuthenticated") === "true";
  }

  async refreshUserData(): Promise<void> {
    const freshUser = await this.getCurrentUserFromServer();
    if (!freshUser) {
      this.logout();
    }
  }
}

export const loginService = new LoginService();
export type { LoginRequest, RegisterRequest, AuthResponse, User };
export default loginService;
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api:frontend/src/utils/services/login.service.ts
