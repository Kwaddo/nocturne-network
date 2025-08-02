import { FC, useEffect, useState } from "react";
import { User } from "@/types/entities/auth.entity";
import { GroupMember } from "@/types/entities/group.entity";
import { FaCrown } from "react-icons/fa";
import { BsCircleFill } from "react-icons/bs";
import { useWebSocket } from "@/contexts/WebSocketContext";

interface GroupMembersProps {
  members: Promise<GroupMember[]>;
  user: User | null;
  inHeader: boolean;
}

const GroupMembers: FC<GroupMembersProps> = ({ members, user, inHeader }) => {
  const { users } = useWebSocket();
  const [memberInfos, setMemberInfos] = useState<
    { avatar: string; username: string; isLeader: boolean }[]
  >([]);

  useEffect(() => {
    let isMounted = true;
    members.then((memberList) => {
      if (!isMounted) return;

      const sortedMembers = [...memberList].sort((a, b) => {
        if (a.is_leader) return -1;
        if (b.is_leader) return 1;
        return 0;
      });

      const memberInfoList = sortedMembers.map((m) => ({
        avatar: m.avatar
          ? m.avatar.startsWith("https")
            ? m.avatar
            : `https://localhost:8080${m.avatar}`
          : "",
        username: m.username,
        isLeader: m.is_leader,
      }));

      setMemberInfos(memberInfoList);
    });
    return () => {
      isMounted = false;
    };
  }, [members]);

  const isOnline = (username: string) => {
    return users.some((u) => u.username === username && u.online);
  };

  const displayMembers = inHeader ? memberInfos.slice(0, 5) : memberInfos;
  const truncated = inHeader && memberInfos.length > 5;

  return (
    <div className="flex flex-wrap gap-1 justify-left p-1 items-center">
      {displayMembers.map((member, idx) => {
        const isCurrentUser =
          user && member.username && member.username === user.username;
        const borderClass = isCurrentUser
          ? "border-[var(--neon-color)]"
          : "border-[var(--placeholder-600)]";
        const sizeClass = inHeader ? "w-6 h-6 text-[0.6em]" : "w-7 h-7 text-[0.7em]";
        const crownSize = inHeader ? 10 : 11;
        const onlineSize = inHeader ? 6 : 8;
        return (
          <div key={idx} className="relative">
            {member.avatar ? (
              <img
                src={member.avatar}
                alt={member.username}
                className={`${sizeClass} rounded-full border-2 shadow ${borderClass} object-cover`}
                style={{ objectFit: "cover" }}
                title={member.isLeader ? "Leader" : "Member"}
              />
            ) : (
              <div
                className={`${sizeClass} rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-profile)] text-xs flex items-center justify-center text-[var(--border-100)] font-semibold border-2 shadow ${borderClass}`}
                title={member.isLeader ? "Leader" : "Member"}
              >
                {(member.username || "U").charAt(0).toUpperCase()}
              </div>
            )}
            {member.isLeader && (
              <span
                className={`absolute -top-1 -right-1 bg-black/40 rounded-full p-[2px]`}
              >
                <FaCrown
                  className="text-yellow-400"
                  size={crownSize}
                  title="Leader"
                />
              </span>
            )}
            {isOnline(member.username) && (
              <span className="absolute -bottom-1 right-[0.6rem]">
                <BsCircleFill
                  className="text-green-400"
                  size={onlineSize}
                  title="Online"
                />
              </span>
            )}
          </div>
        );
      })}
      {truncated && (
        <span className="ml-1 text-xs text-[var(--text)] font-semibold">
          +{memberInfos.length - 5}
        </span>
      )}
    </div>
  );
};

export default GroupMembers;
