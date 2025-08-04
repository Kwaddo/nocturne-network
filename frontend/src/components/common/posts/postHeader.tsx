import { formatTimestamp } from "@/lib/date";
import { Dumbbell, Gamepad2, Music, Paintbrush, Sparkles } from "lucide-react";
import { JSX } from "react";
import { useNavigate } from "react-router-dom";

type PostHeaderProps = {
  username: string;
  avatar?: string;
  createdAt: string;
  categories: string[];
  isInProfile?: boolean;
  inReacted?: boolean;
};

const backendurl = "https://localhost:8080";

export default function PostHeader({
  username,
  avatar,
  createdAt,
  categories,
  isInProfile,
  inReacted,
}: PostHeaderProps) {
  const navigate = useNavigate();

  const categoryIcons: { [key: string]: JSX.Element } = {
    music: <Music className={`${isInProfile ? "w-3 h-3" : "w-3.5 h-3.5"}`} />,
    art: (
      <Paintbrush className={`${isInProfile ? "w-3 h-3" : "w-3.5 h-3.5"}`} />
    ),
    games: (
      <Gamepad2 className={`${isInProfile ? "w-3 h-3" : "w-3.5 h-3.5"} `} />
    ),
    sport: (
      <Dumbbell className={`${isInProfile ? "w-3 h-3" : "w-3.5 h-3.5"} `} />
    ),
    general: (
      <Sparkles className={`${isInProfile ? "w-3 h-3" : "w-3.5 h-3.5"} `} />
    ),
  };

  const parsedCategories = categories
    .flatMap((c) => c.split(",").map((cat) => cat.trim().toLowerCase()))
    .filter((cat) => cat.length > 0);

  const uniqueCategories = [...new Set(parsedCategories)];
  return (
    <div className="flex py-3 px-2 justify-between">
      {(!isInProfile || inReacted) && (
        <div>
          <div
            className={`rounded-full ${
              inReacted ? "w-8 h-8" : "w-15.5 h-15.5"
            } flex items-center justify-center bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] cursor-pointer`}
            onClick={() => navigate(`/profile/${username}`)}
          >
            {avatar ? (
              <img
                src={`${backendurl}${avatar} `}
                alt="Post avatar"
                className={`rounded-full ${
                  inReacted ? "w-8 h-8" : "w-15.5 h-15.5"
                } object-cover`}
              />
            ) : (
              <span
                className={`text-[var(--text)] cursor-default font-semibold ${
                  isInProfile ? "text-sm" : "text-2xl"
                }`}
              >
                {username.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col justify-around w-full pl-2">
        <div
          className={`flex ${
            isInProfile && !inReacted ? "justify-end" : "justify-between"
          } `}
        >
          {(!isInProfile || inReacted) && (
            <p
              className={`text-[var(--text)]/80 font-semibold ${
                inReacted ? "text-xs" : "text-md"
              }`}
            >
              {username}
            </p>
          )}
          <span
            className={`${
              isInProfile ? "text-[0.6em]" : "text-sm"
            } text-[var(--text)]/50 whitespace-nowrap cursor-default`}
          >
            {formatTimestamp(createdAt)}
          </span>
        </div>
        <div
          className={`flex ${
            isInProfile && !inReacted ? "gap-1 absolute left-3" : "gap-3"
          } text-[var(--text)]/60`}
        >
          {uniqueCategories.map((cat) => (
            <span key={cat} title={cat}>
              {categoryIcons[cat] || categoryIcons["general"]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
