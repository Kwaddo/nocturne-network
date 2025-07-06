import { NotificationObject } from "@/types/entities/notification.entity";

export interface GetNotificationsResponse {
  notifications: NotificationObject[];
  unread_count: number;
  success: boolean;
}
