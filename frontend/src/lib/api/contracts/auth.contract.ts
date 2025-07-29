import { initContract } from "@ts-rest/core";
import { LoginRequest, AuthResponse } from "@/types/dto/auth.dto";

const c = initContract();

export const authContract = c.router({
  login: {
    method: "POST",
    path: "/api/auth/login",
    contentType: "application/json",
    body: c.type<LoginRequest>(),
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
  register: {
    method: "POST",
    path: "/api/auth/register",
    body: c.type<FormData>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
  logout: {
    method: "POST",
    path: "/api/auth/logout",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  validate: {
    method: "GET",
    path: "/api/auth/validate",
    responses: {
      200: c.type<{ valid: boolean }>(),
    },
  },
  me: {
    method: "GET",
    path: "/api/auth/me",
    responses: {
      200: c.type<AuthResponse>(),
    },
  },
});