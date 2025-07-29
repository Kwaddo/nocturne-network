import { motion } from "framer-motion";
import { NotificationObject } from "@/types/entities/notification.entity";
import { formatTimestamp } from "@/lib/date";
import NotificationIcon from "./icon";
import { useGroups } from "@/contexts/GroupsContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useConnection } from "@/hooks/useConnection";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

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
  const { notifications } = useNotifications();
  const { setNotifications } = useWebSocket();
  const navigate = useNavigate();

  const getNotificationText = (notification: NotificationObject) => {
    const { type, from_username, group_id } = notification;
    let groupName = "";
    if (group_id !== undefined && group_id !== null) {
      const group = Array.isArray(allGroups)
        ? allGroups.find((g) => g.id === group_id)
        : undefined;
      if (group) {
        groupName = group.title;
      }
    }
    switch (type) {
      case "MESSAGE":
        return `${from_username} sent you a message`;
      case "COMMENT":
        return `${from_username} commented on your post`;
      case "REACTION":
        return `${from_username} reacted to your post`;
      case "FOLLOW_REQUEST":
        return `${from_username} wants to follow you`;
      case "FOLLOW":
        return `${from_username} started following you`;
      case "FOLLOW_ACCEPTED":
        return `${from_username} accepted your follow request`;
      case "FOLLOW_REJECTED":
        return `${from_username} rejected your follow request`;
      case "GROUP_JOIN_REQUEST":
        return groupName
          ? `${from_username} wants to join your group "${groupName}"`
          : `${from_username} wants to join your group`;
      case "GROUP_JOIN_INVITE":
        return groupName
          ? `${from_username} invited you to join the group "${groupName}"`
          : `${from_username} invited you to join a group`;
      case "GROUP_INVITE_ACCEPTED":
        return groupName
          ? `${from_username} has joined "${groupName}!"`
          : `${from_username} has joined the group!`;
      case "GROUP_INVITE_REJECTED":
        return groupName
          ? `${from_username} rejected your invite to join "${groupName}"`
          : `${from_username} rejected your invite to join the group`;
      case "GROUP_REQUEST_REJECTED":
        return groupName
          ? `${from_username} rejected your request to join "${groupName}"`
          : `${from_username} rejected your request to join the group`;
      case "GROUP_REQUEST_ACCEPTED":
        return groupName
          ? `You have joined "${groupName}!"`
          : `You have joined the group!`;
      case "GROUP_EVENT":
        return groupName
          ? `${from_username} posted a new event in "${groupName}"`
          : `${from_username} posted a new group event`;
      default:
        return `New notification from ${from_username}`;
    }
  };

  const handleAccept = useCallback(() => {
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
  }, [notification, joinGroup, setNotifications, acceptFollowRequest]);

  const handleDecline = useCallback(() => {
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
  }, [notification, declineGroup, setNotifications, rejectFollowRequest]);

  const isGroupJoinHandled =
    (notification.type === "GROUP_JOIN_REQUEST" ||
      notification.type === "GROUP_JOIN_INVITE") &&
    (notification.accepted === true ||
      notification.accepted === false ||
      notifications.some(
        (n) =>
          (n.type === "GROUP_INVITE_ACCEPTED" ||
            n.type === "GROUP_REQUEST_REJECTED" ||
            n.type === "GROUP_JOIN_REJECTED" ||
            n.type === "GROUP_INVITE_REJECTED") &&
          n.group_id === notification.group_id
      ));

  const isFollowRequestHandled =
    notification.type === "FOLLOW_REQUEST" &&
    (notification.accepted === true || notification.accepted === false);

  const handleNotificationClick = () => {
    const groupTypes = [
      "GROUP_JOIN_INVITE",
      "GROUP_INVITE_ACCEPTED",
      "GROUP_INVITE_REJECTED",
      "GROUP_REQUEST_ACCEPTED",
      "GROUP_REQUEST_REJECTED",
      "GROUP_MESSAGE_REACTION",
      "GROUP_EVENT",
      "GROUP_JOIN_REQUEST",
    ];
    const excludedTypes = [
      "GROUP_INVITE_REJECTED",
      "GROUP_REQUEST_REJECTED",
      "GROUP_JOIN_REQUEST",
    ];

    if (
      (notification.type === "COMMENT" || notification.type === "REACTION") &&
      notification.post_id
    ) {
      if (onClose) onClose();
      navigate(`/?post=${notification.post_id}`);
      return;
    }

    if (
      notification.type === "MESSAGE" &&
      onOpenChat &&
      notification.from_user_id &&
      notification.from_username
    ) {
      onOpenChat(notification.from_user_id, notification.from_username, "");
      if (onClose) onClose();
      return;
    }

    const followTypes = [
      "FOLLOW_REQUEST",
      "FOLLOW",
      "FOLLOW_ACCEPTED",
      "FOLLOW_REJECTED",
    ];
    if (followTypes.includes(notification.type) && notification.from_username) {
      if (onClose) onClose();
      navigate(`/profile/${notification.from_username}`);
      return;
    }

    if (
      groupTypes.includes(notification.type) &&
      notification.group_id &&
      !excludedTypes.includes(notification.type) &&
      notification.accepted !== false
    ) {
      if (onClose) onClose();
      navigate(`/channel/${notification.group_id}`);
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
      }`}
      onClick={(e) => {
        e.stopPropagation();
        handleNotificationClick();
      }}
    >
      <div>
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
        {notification.type === "GROUP_JOIN_REQUEST" ||
        notification.type === "GROUP_JOIN_INVITE" ||
        notification.type === "FOLLOW_REQUEST" ? (
          !isGroupJoinHandled && !isFollowRequestHandled ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAccept}
                className="text-xs bg-gray-700 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={handleDecline}
                className="text-xs bg-gray-700 text-white px-3 py-1 rounded hover:bg-red-600 transition"
              >
                Decline
              </button>
            </div>
          ) : null
        ) : null}
      </div>

      {!notification.seen && (
        <div className="absolute right-2 top-3 w-2 h-2 bg-neonBlue rounded-full" />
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
