import { FC } from "react";
import { User } from "@/types/entities/auth.entity";
import { FaCrown } from "react-icons/fa";

const GroupMembers: FC<{
  memberInfos: { avatar: string; username: string; isLeader: boolean }[];
  user: User | null;
}> = ({ memberInfos, user }) => (
  <div className="flex flex-wrap gap-2 justify-center px-4 pb-4">
    {memberInfos.map((member, idx) => {
      const isCurrentUser =
        user && member.username && member.username === user.username;
      const borderClass = isCurrentUser ? "border-neonBlue" : "border-gray-600";
      return (
        <div key={idx} className="relative">
          {member.avatar ? (
            <img
              src={member.avatar}
              alt={member.username}
              className={`w-8 h-8 rounded-full border-2 shadow ${borderClass}`}
              title={member.isLeader ? "Leader" : "Member"}
            />
          ) : (
            <div
              className={`w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm border-2 shadow ${borderClass}`}
              title={member.isLeader ? "Leader" : "Member"}
            >
              {(member.username || "U").charAt(0).toUpperCase()}
            </div>
          )}
          {member.isLeader && (
            <span className="absolute -top-1 -right-1 bg-[#000F1A] rounded-full p-[2px]">
              <FaCrown className="text-yellow-400" size={14} title="Leader" />
            </span>
          )}
        </div>
      );
    })}
  </div>
);

export default GroupMembers;
