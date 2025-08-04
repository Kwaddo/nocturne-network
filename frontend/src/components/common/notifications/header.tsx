import { X } from "lucide-react";

interface NotificationHeaderProps {
  unreadCount: number;
  onClose: () => void;
}

const NotificationHeader = ({
  unreadCount,
  onClose,
}: NotificationHeaderProps) => {
  return (
    <div className="flex bg-[var(--to-post)] items-center justify-between p-4 border border-x-0 border-t-0 border-b-[var(--neon-border)]">
      <div className="flex items-center gap-2">
        <h2 className="text-[22px] font-semibold text-whitesmoke">Notifications</h2>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            {unreadCount}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onClose}
          className="text-[var(--text)] hover:text-red-500 cursor-pointer transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

export default NotificationHeader;
