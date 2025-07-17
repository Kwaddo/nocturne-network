import { formatTimestamp } from "@/lib/date";
import { Dumbbell, Gamepad2, Music, Paintbrush, Sparkles } from "lucide-react";
import { JSX } from "react";

type PostHeaderProps = {
  username: string;
  avatar?: string;
  createdAt: string;
  categories: string[];
};

const categoryIcons: { [key: string]: JSX.Element } = {
  music: <Music className="w-3.5 h-3.5" />,
  art: <Paintbrush className="w-3.5 h-3.5" />,
  games: <Gamepad2 className="w-3.5 h-3.5" />,
  sport: <Dumbbell className="w-3.5 h-3.5" />,
  general: <Sparkles className="w-3.5 h-3.5" />,
};
const backendurl = "http://localhost:8080";

export default function PostHeader({
  username,
  avatar,
  createdAt,
  categories,
}: PostHeaderProps) {
  const parsedCategories = categories
    .flatMap((c) => c.split(",").map((cat) => cat.trim().toLowerCase()))
    .filter((cat) => cat.length > 0);

  const uniqueCategories = [...new Set(parsedCategories)];
  return (
    <div className="flex py-3 px-2 justify-between">
      <div>
        <div className="rounded-full w-15.5 h-15.5 flex items-center justify-center bg-gradient-to-b from-[#003852] to-[#000F1A]">
          {avatar ? (
            <img
              src={`${backendurl}${avatar}`}
              alt="Post avatar"
              className="rounded-full w-15.5 h-15.5 object-cover"
            />
          ) : (
            <span className="text-white font-semibold text-2xl">
              {username.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col justify-around w-full pl-2">
        <div className="flex justify-between">
          <p className="text-white/80 font-semibold text-md">{username}</p>
          <span className="text-sm text-white/50 whitespace-nowrap">
            {formatTimestamp(createdAt)}
          </span>
        </div>
        <div className="flex gap-3 text-white/60">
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
