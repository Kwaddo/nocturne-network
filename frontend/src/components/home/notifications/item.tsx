import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { NotificationObject } from "@/types/entities/notification.entity";
import { formatTimestamp } from "@/lib/date";
import NotificationIcon from "./icon";

interface NotificationItemProps {
  notification: NotificationObject;
  loadingStates: {
    deleting: Set<number>;
    markingAsSeen: Set<number>;
  };
  onMarkAsSeen: (notification: NotificationObject) => void;
  onDeleteNotification: (notification: NotificationObject) => void;
  onClose: () => void;
}

const NotificationItem = ({
  notification,
  loadingStates,
  onMarkAsSeen,
  onDeleteNotification,
  onClose,
}: NotificationItemProps) => {
  const getNotificationText = (notification: NotificationObject) => {
    const { type, from_username } = notification;

    switch (type) {
      case "MESSAGE":
        return `${from_username} sent you a message`;
      case "LIKE":
        return `${from_username} liked your post`;
      case "COMMENT":
        return `${from_username} commented on your post`;
      case "REACTION":
        return `${from_username} reacted to your post`;
      case "FOLLOW_REQUEST":
        return `${from_username} wants to follow you`;
      case "FOLLOW_ACCEPTED":
        return `${from_username} accepted your follow request`;
      case "GROUP_JOIN_REQUEST":
        return `${from_username} wants to join your group`;
      case "GROUP_JOIN_INVITE":
        return `${from_username} invited you to join a group`;
      case "GROUP_MESSAGE_REACTION":
        return `${from_username} reacted to your group message`;
      default:
        return `New notification from ${from_username}`;
    }
  };

  const handleNotificationClick = (notification: NotificationObject) => {
    if (!notification.seen) {
      onMarkAsSeen(notification);
    }
  };

  const handleNotificationNavigation = (notification: NotificationObject) => {
    switch (notification.type) {
      case "MESSAGE":
        onClose();
        break;
      case "LIKE":
        onClose();
        break;
      case "COMMENT":
        onClose();
        break;
      case "FOLLOW_REQUEST":
        onClose();
        break;
      case "FOLLOW_ACCEPTED":
        onClose();
        break;
      case "GROUP_JOIN_REQUEST":
        onClose();
        break;
      case "GROUP_JOIN_INVITE":
        onClose();
        break;
      default:
        break;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-3 mb-2 rounded-lg border transition-colors group relative ${
        notification.seen
          ? "bg-[#001a2e] border-gray-600"
          : "bg-[#002040] border-neonBlueBorder"
      } ${
        notification.id &&
        notification.id > 0 &&
        loadingStates.markingAsSeen.has(notification.id)
          ? "opacity-50"
          : ""
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Main notification content - clickable to mark as seen */}
      <div
        className="cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleNotificationClick(notification);
        }}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            <NotificationIcon type={notification.type} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-whitesmoke mb-1">
              {getNotificationText(notification)}
            </p>
            <p className="text-xs text-gray-400">
              {formatTimestamp(notification.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 gap-2">
        {/* Navigation button (opens/navigates to content) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleNotificationNavigation(notification);
          }}
          className="text-xs text-neonBlue hover:text-neonBlue/80 transition-colors px-2 py-1 rounded"
        >
          View
        </button>

        {notification.id && notification.id > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDeleteNotification(notification);
            }}
            disabled={
              !!(notification.id && loadingStates.deleting.has(notification.id))
            }
            className="text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50 p-1 rounded"
          >
            {notification.id && loadingStates.deleting.has(notification.id) ? (
              <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
          </button>
        )}
      </div>

      {/* Unread indicator */}
      {!notification.seen && (
        <div className="absolute right-2 top-3 w-2 h-2 bg-neonBlue rounded-full" />
      )}

      {/* Real-time indicator for new notifications */}
      {notification.id === 0 && (
        <div className="absolute left-1 top-1 w-1 h-1 bg-green-400 rounded-full animate-pulse" />
      )}
    </motion.div>
  );
};

export default NotificationItem;
