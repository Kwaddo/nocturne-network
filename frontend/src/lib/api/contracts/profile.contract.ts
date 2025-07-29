import { initContract } from "@ts-rest/core";
import { z } from "zod";
import {
  EditProfileRequest,
  GetProfileResponse,
  SearchUsersResponse,
} from "@/types/dto/profile.dto";

const c = initContract();

export const profileContract = c.router({
  getProfile: {
    method: "GET",
    path: "/api/profile",
    query: z.object({
      username: z.string(),
    }),
    responses: {
      200: c.type<GetProfileResponse>(),
    },
  },
  editProfile: {
    method: "POST",
    path: "/api/profile/edit",
    body: c.type<EditProfileRequest>(),
    contentType: "multipart/form-data",
    responses: {
      200: c.type<{ success: boolean; message: string }>(),
    },
  },
  searchUsers: {
    method: "GET",
    path: "/api/profile/search",
    query: z.object({
      q: z.string(),
    }),
    responses: {
      200: c.type<SearchUsersResponse>(),
    },
  },
});
