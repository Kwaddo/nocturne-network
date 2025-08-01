import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/contexts/NotificationContext";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import NotificationHeader from "./notifications/header";
import NotificationContent from "./notifications/content";

interface NotificationContainerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChat?: (userId: number, username: string, avatar: string) => void;
}

const NotificationContainer = ({
  isOpen,
  onClose,
  onOpenChat,
}: NotificationContainerProps) => {
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    refreshNotifications,
    markAllAsSeen,
  } = useNotifications();
  const { handleApiError } = useApiErrorHandler();

  useEffect(() => {
    if (isOpen && unreadCount > 0) {
      markAllAsSeen().catch((error) => {
        handleApiError(error);
        console.error("Error marking all notifications as seen:", error);
      });
    }
  }, [isOpen, unreadCount, markAllAsSeen, handleApiError]);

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
            className="fixed right-0 top-0 h-full w-80 bg-[#001122] border-l border-[var(--neon-border)] z-50 flex flex-col"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
            }}
          >
            <NotificationHeader unreadCount={unreadCount} onClose={onClose} />

            <NotificationContent
              notifications={notifications}
              isLoading={isLoading}
              error={error}
              onRefresh={refreshNotifications}
              onClose={onClose}
              onOpenChat={onOpenChat}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationContainer;
