import { MessageCircle, Heart, UserPlus, Users, Bell } from "lucide-react";

const NotificationIcon = ({ type }: { type: string }) => {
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

export default NotificationIcon;
