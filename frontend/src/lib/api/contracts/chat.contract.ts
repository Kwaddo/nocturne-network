import { initContract } from "@ts-rest/core";
import { z } from "zod";
import {
  GetMessagesRequest,
  GetGroupMessagesRequest,
} from "@/types/dto/chat.dto";

const c = initContract();

export const chatContract = c.router({
  getAllMessages: {
    method: "GET",
    path: "/api/chat/get-all-messages",
    query: z.object({
      user_id: z.string(),
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetMessagesRequest>(),
    },
  },
  getGroupChatMessages: {
    method: "GET",
    path: "/api/group/chat/get-all-messages",
    query: z.object({
      group_id: z.string(),
      page: z.string().optional(),
    }),
    responses: {
      200: c.type<GetGroupMessagesRequest>(),
    },
  },
});