import { FC } from "react";
import { Group } from "@/types/entities/group.entity";

const GroupHeader: FC<{ group: Group; }> = ({
  group,
}) => (
  <div
    className="flex items-center rounded-xl px-3 py-2 transition-colors relative"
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
      className={`w-14 h-14 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-profile)] flex items-center justify-center text-[var(--text)] font-semibold text-xl ${group.avatar ? "hidden" : "flex"
        }`}
    >
      {(group.title || "G").charAt(0).toUpperCase()}
    </div>
  </div>
);

export default GroupHeader;
