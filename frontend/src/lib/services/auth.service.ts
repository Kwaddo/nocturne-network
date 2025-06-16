import { User } from "@/types/entities/auth.entity";

export class AuthService {
  setUser(user: User) {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("isAuthenticated", "true");
  }

  getUser() {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }

  clearUser() {
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");
  }

  isAuthenticated(): boolean {
    return localStorage.getItem("isAuthenticated") === "true";
  }
}

export const authService = new AuthService();
