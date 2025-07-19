import { FC } from "react";
import { Group } from "@/types/entities/group.entity";

const GroupHeader: FC<{ group: Group }> = ({ group }) => (
  <div className="flex items-center justify-center p-2">
    {group.avatar ? (
      <img
        src={`http://localhost:8080${group.avatar}`}
        alt={group.title || "Group"}
        className="w-8 h-8 rounded-full object-cover"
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
      className={`w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm ${
        group.avatar ? "hidden" : "flex"
      }`}
    >
      {(group.title || "G").charAt(0).toUpperCase()}
    </div>
    <div className="px-2 py-2 flex flex-col items-center justify-center">
      <span className="text-lg font-bold text-white">{group.title}</span>
      <span className="text-sm text-gray-400 mt-0.5 break-words max-w-[16rem] text-center">
        {(group.description || "").length > 50
          ? group.description?.slice(0, 50) + "…"
          : group.description || ""}
      </span>
    </div>
  </div>
);

export default GroupHeader;
