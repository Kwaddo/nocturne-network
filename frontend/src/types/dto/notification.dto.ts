import { NotificationObject } from "@/types/entities/notification.entity";

export interface GetNotificationsResponse {
  notifications: NotificationObject[];
  success: boolean;
}
