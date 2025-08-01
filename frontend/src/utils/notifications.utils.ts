import { NotificationObject } from "@/types/entities/notification.entity";
import { Group } from "@/types/entities/group.entity";

export const getNotificationText = (
  notification: NotificationObject,
  allGroups?: Group[]
) => {
  const { type, from_username, group_id } = notification;
  let groupName = "";
  if (group_id !== undefined && group_id !== null && allGroups) {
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
    case "GROUP_LEAVE":
      return groupName
        ? `${from_username} has left the group "${groupName}"`
        : `${from_username} has left the group`;
    default:
      return `New notification from ${from_username}`;
  }
};

export const handleNotificationClick = (
  notification: NotificationObject,
  navigate: (url: string) => void,
  onClose?: () => void,
  onOpenChat?: (userId: number, username: string, avatar: string) => void
) => {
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
    console.log(notification);
    if (onClose) onClose();
    if (notification.group_id) {
      navigate(
        `/channel/${notification.group_id}/?post=${notification.post_id}`
      );
    } else {
      navigate(`/?post=${notification.post_id}`);
    }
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
