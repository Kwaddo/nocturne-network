import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MessageCircle,
  Heart,
  UserPlus,
  Users,
  Trash2,
  Bell,
  RefreshCw,
} from "lucide-react";
import { NotificationObject } from "@/types/entities/notification.entity";
import { useNotifications } from "@/hooks/useNotifications";
import { formatTimestamp } from "@/lib/date";

interface NotificationContainerProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationContainer = ({
  isOpen,
  onClose,
}: NotificationContainerProps) => {
  const [loadingStates, setLoadingStates] = useState<{
    deleting: Set<number>;
    markingAsSeen: Set<number>;
  }>({
    deleting: new Set(),
    markingAsSeen: new Set(),
  });

  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    refreshNotifications,
    deleteNotification,
    markAsSeen,
    clearAllNotifications,
  } = useNotifications();

  console.log("Notifications:", notifications);

  const handleMarkAsSeen = async (notification: NotificationObject) => {
    if (notification.seen) return;

    if (!notification.id || notification.id === 0) {
      markAsSeen(notification.id || 0);
      return;
    }

    setLoadingStates((prev) => ({
      ...prev,
      markingAsSeen: new Set([...prev.markingAsSeen, notification.id!]),
    }));

    try {
      await markAsSeen(notification.id);
    } catch (error) {
      console.error("Error marking notification as seen:", error);
    } finally {
      setLoadingStates((prev) => ({
        ...prev,
        markingAsSeen: new Set(
          [...prev.markingAsSeen].filter((id) => id !== notification.id)
        ),
      }));
    }
  };

  const handleDeleteNotification = async (notification: NotificationObject) => {
    if (!notification.id) return;

    setLoadingStates((prev) => ({
      ...prev,
      deleting: new Set([...prev.deleting, notification.id!]),
    }));

    try {
      await deleteNotification(notification.id);
    } catch (error) {
      console.error("Error deleting notification:", error);
    } finally {
      setLoadingStates((prev) => ({
        ...prev,
        deleting: new Set(
          [...prev.deleting].filter((id) => id !== notification.id)
        ),
      }));
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "MESSAGE":
        return <MessageCircle size={16} className="text-blue-400" />;
      case "LIKE":
      case "REACTION":
        return <Heart size={16} className="text-red-400" />;
      case "FOLLOW_REQUEST":
      case "FOLLOW_ACCEPTED":
        return <UserPlus size={16} className="text-green-400" />;
      case "GROUP_JOIN_REQUEST":
      case "GROUP_JOIN_INVITE":
        return <Users size={16} className="text-purple-400" />;
      default:
        return <Bell size={16} className="text-gray-400" />;
    }
  };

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
        return `${from_username} reacted to your message`;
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
      handleMarkAsSeen(notification);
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
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                onClose();
              }
            }}
          />

          {/* Notification Panel */}
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-80 bg-[#001122] border-l border-neonBlueBorder z-50 flex flex-col"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
            }}
          >
            {/* Header */}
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
                  onClick={refreshNotifications}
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
                    onClick={clearAllNotifications}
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

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin w-6 h-6 border-2 border-neonBlue border-t-transparent rounded-full" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-32 text-red-400">
                  <p className="text-sm mb-2">{error}</p>
                  <button
                    onClick={refreshNotifications}
                    className="text-xs text-neonBlue hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                  <Bell size={32} className="mb-2 opacity-50" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                <div className="p-2">
                  {notifications.map((notification, index) => (
                    <motion.div
                      key={notification.id || `realtime-${index}`}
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
                            {getNotificationIcon(notification.type)}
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
                              handleDeleteNotification(notification);
                            }}
                            disabled={
                              !!(
                                notification.id &&
                                loadingStates.deleting.has(notification.id)
                              )
                            }
                            className="text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50 p-1 rounded"
                          >
                            {notification.id &&
                            loadingStates.deleting.has(notification.id) ? (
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
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationContainer;
