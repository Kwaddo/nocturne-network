import { motion } from "framer-motion";
import { NotificationObject } from "@/types/entities/notification.entity";
import { formatTimestamp } from "@/lib/date";
import NotificationIcon from "./icon";
import { useGroups } from "@/contexts/GroupsContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useConnection } from "@/hooks/useConnection";
import { useCallback, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  getNotificationText,
  handleNotificationClick,
} from "@/utils/notifications.utils";

interface NotificationItemProps {
  notification: NotificationObject;
  onClose?: () => void;
  onOpenChat?: (userId: number, username: string, avatar: string) => void;
}

const NotificationItem = ({
  notification,
  onClose,
  onOpenChat,
}: NotificationItemProps) => {
  const { allGroups, joinGroup, declineGroup } = useGroups();
  const { acceptFollowRequest, rejectFollowRequest } = useConnection(
    notification.from_username,
    notification.from_user_id
  );
  const { setNotifications } = useWebSocket();
  const navigate = useNavigate();

  const handleAccept = useCallback(
    async (e: MouseEvent) => {
      e.stopPropagation();

      if (notification.type === "GROUP_JOIN_REQUEST") {
        if (notification.group_id) {
          joinGroup(notification.group_id, notification.from_user_id);
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notification.id ? { ...n, accepted: true } : n
            )
          );
        }
      } else if (notification.type === "GROUP_JOIN_INVITE") {
        if (notification.group_id) {
          joinGroup(notification.group_id);
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notification.id ? { ...n, accepted: true } : n
            )
          );
        }
      } else if (notification.type === "FOLLOW_REQUEST") {
        acceptFollowRequest(notification.from_user_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, accepted: true } : n
          )
        );
      }
    },
    [notification, joinGroup, setNotifications, acceptFollowRequest]
  );

  const handleDecline = useCallback(
    async (e: MouseEvent) => {
      e.stopPropagation();

      if (notification.type === "GROUP_JOIN_REQUEST") {
        if (notification.group_id) {
          declineGroup(notification.group_id, notification.from_user_id);
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notification.id ? { ...n, accepted: false } : n
            )
          );
        }
      } else if (notification.type === "GROUP_JOIN_INVITE") {
        if (notification.group_id) {
          declineGroup(notification.group_id);
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notification.id ? { ...n, accepted: false } : n
            )
          );
        }
      } else if (notification.type === "FOLLOW_REQUEST") {
        rejectFollowRequest(notification.from_user_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, accepted: false } : n
          )
        );
      }
    },
    [notification, declineGroup, setNotifications, rejectFollowRequest]
  );

  const isGroupJoinHandled =
    (notification.type === "GROUP_JOIN_REQUEST" ||
      notification.type === "GROUP_JOIN_INVITE") &&
    (notification.accepted === true || notification.accepted === false);

  const isFollowRequestHandled =
    notification.type === "FOLLOW_REQUEST" &&
    (notification.accepted === true || notification.accepted === false);

  const hasActionButtons =
    (notification.type === "GROUP_JOIN_REQUEST" ||
      notification.type === "GROUP_JOIN_INVITE" ||
      notification.type === "FOLLOW_REQUEST") &&
    !isGroupJoinHandled &&
    !isFollowRequestHandled;

  const handleNotificationClickWrapper = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (hasActionButtons) {
      return;
    }

    handleNotificationClick(notification, navigate, onClose, onOpenChat);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-3 mb-2 rounded-lg transition-colors group relative ${
        notification.seen ? "text-[var(--text3)]" : "text-[var(--text)]"
      } ${hasActionButtons ? "cursor-default" : "cursor-pointer"}`}
      onClick={handleNotificationClickWrapper}
    >
      <div>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            <NotificationIcon type={notification.type} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-whitesmoke mb-1">
              {getNotificationText(notification, allGroups)}
            </p>
            <p className="text-xs text-[var(--placeholder-500)] cursor-default">
              {formatTimestamp(notification.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 gap-2">
        {hasActionButtons && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAccept}
              className="text-xs bg-gray-700 text-white px-3 py-1 rounded hover:bg-[var(--neon-color)] hover:text-[var(--text)] cursor-pointer transition"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={handleDecline}
              className="text-xs cursor-pointer bg-gray-700 text-white px-3 py-1 rounded hover:bg-red-600 transition"
            >
              Decline
            </button>
          </div>
        )}
      </div>

      {!notification.seen && (
        <div className="absolute right-2 top-3 w-2 h-2 bg-[var(--neon-color)] rounded-full" />
      )}
      {notification.id === 0 && (
        <div className="absolute left-1 top-1 w-1 h-1 bg-green-400 rounded-full animate-pulse" />
      )}

      {notification.type === "FOLLOW_REQUEST" && (
        <div className="mt-2 flex items-center gap-1">
          {notification.accepted === true && (
            <span className="text-green-400 text-xs font-semibold flex items-center gap-1">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Accepted
            </span>
          )}
          {notification.accepted === false && (
            <span className="text-red-400 text-xs font-semibold flex items-center gap-1">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              Rejected
            </span>
          )}
        </div>
      )}

      {(notification.type === "GROUP_JOIN_REQUEST" ||
        notification.type === "GROUP_JOIN_INVITE") && (
        <div className="mt-2 flex items-center gap-1">
          {notification.accepted === true && (
            <span className="text-green-400 text-xs font-semibold flex items-center gap-1">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Accepted
            </span>
          )}
          {notification.accepted === false && (
            <span className="text-red-400 text-xs font-semibold flex items-center gap-1">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              Rejected
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default NotificationItem;
