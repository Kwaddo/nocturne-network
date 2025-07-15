import { createContext, useContext } from "react";
import { NotificationObject } from "@/types/entities/notification.entity";

export interface NotificationContextType {
  notifications: NotificationObject[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  refreshNotifications: () => void;
  deleteNotification: (notificationId: number) => Promise<void>;
  markAsSeen: (notificationId: number) => Promise<void>;
  markAllAsSeen: () => Promise<void>;
  clearAllNotifications: () => void;
  isDeletingNotification: boolean;
  isMarkingAsSeen: boolean;
}

export const NotificationContext = createContext<
  NotificationContextType | undefined
>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};
