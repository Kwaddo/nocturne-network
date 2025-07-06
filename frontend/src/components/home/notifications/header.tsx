import { X, RefreshCw } from "lucide-react";
import { NotificationObject } from "@/types/entities/notification.entity";

interface NotificationHeaderProps {
  unreadCount: number;
  isLoading: boolean;
  notifications: NotificationObject[];
  onClose: () => void;
  onRefresh: () => void;
  onClearAll: () => void;
}

const NotificationHeader = ({
  unreadCount,
  isLoading,
  notifications,
  onClose,
  onRefresh,
  onClearAll,
}: NotificationHeaderProps) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-neonBlueBorder">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold text-whitesmoke">
          Notifications
        </h2>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            {unreadCount}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onRefresh}
          className="text-gray-400 hover:text-neonBlue transition-colors"
          disabled={isLoading}
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
        </button>
        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-gray-400 hover:text-red-400 transition-colors"
          >
            Clear All
          </button>
        )}
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-whitesmoke transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

export default NotificationHeader;