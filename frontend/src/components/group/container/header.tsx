import { FC } from "react";
import { Group } from "@/types/entities/group.entity";

const GroupHeader: FC<{ group: Group; onClick: () => void }> = ({
  group,
  onClick,
}) => (
  <div
    className="flex items-center rounded-xl px-3 py-2 shadow cursor-pointer hover:bg-[#002535] transition-colors relative"
    onClick={onClick}
    tabIndex={0}
    role="button"
    aria-label="Show group info"
  >
    {group.avatar ? (
      <img
        src={`https://localhost:8080${group.avatar}`}
        alt={group.title || "Group"}
        className="w-14 h-14 rounded-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
          const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
          if (nextSibling) {
            nextSibling.style.display = "flex";
          }
        }}
      />
    ) : null}
    <div
      className={`w-14 h-14 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm ${
        group.avatar ? "hidden" : "flex"
      }`}
    >
      {(group.title || "G").charAt(0).toUpperCase()}
    </div>
  </div>
);

export default GroupHeader;
