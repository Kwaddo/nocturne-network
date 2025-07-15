import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NotificationObject } from "@/types/entities/notification.entity";
import { useNotifications } from "@/contexts/NotificationContext";
import NotificationHeader from "./notifications/header";
import NotificationContent from "./notifications/content";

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
    markAllAsSeen,
    clearAllNotifications,
  } = useNotifications();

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

  const handleMarkAllAsSeen = async () => {
    if (unreadCount === 0) return;

    try {
      await markAllAsSeen();
    } catch (error) {
      console.error("Error marking all notifications as seen:", error);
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
            <NotificationHeader
              unreadCount={unreadCount}
              notifications={notifications}
              onClose={onClose}
              onClearAll={clearAllNotifications}
              onMarkAllAsSeen={handleMarkAllAsSeen}
            />

            <NotificationContent
              notifications={notifications}
              isLoading={isLoading}
              error={error}
              loadingStates={loadingStates}
              onMarkAsSeen={handleMarkAsSeen}
              onDeleteNotification={handleDeleteNotification}
              onClose={onClose}
              onRefresh={refreshNotifications}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationContainer;
