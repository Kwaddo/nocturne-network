import { initContract } from "@ts-rest/core";
import { z } from "zod";
import { GetNotificationsResponse } from "@/types/dto/notification.dto";

const c = initContract();

export const notificationContract = c.router({
  getNotifications: {
    method: "GET",
    path: "/api/notifications/get",
    responses: {
      200: c.type<GetNotificationsResponse>(),
    },
  },
  deleteNotification: {
    method: "DELETE",
    path: "/api/notifications/delete",
    query: z.object({
      notification_id: z.string(),
    }),
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  deleteAllNotifications: {
    method: "DELETE",
    path: "/api/notifications/delete-all",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
  markAllAsSeen: {
    method: "POST",
    path: "/api/notifications/mark-all-as-seen",
    body: c.type<void>(),
    responses: {
      200: c.type<void>(),
    },
  },
});
