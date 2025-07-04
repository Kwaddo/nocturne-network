import { formatTimestamp } from "@/lib/date";
import {
  Dumbbell,
  Gamepad2,
  Music,
  Paintbrush,
  Sparkles,
} from "lucide-react";
import { JSX } from "react";

type PostHeaderProps = {
  username: string;
  createdAt: string;
  commentCount: number;
  categories: string[];
};

const categoryIcons: { [key: string]: JSX.Element } = {
  music: <Music className="w-3.5 h-3.5" />,
  art: <Paintbrush className="w-3.5 h-3.5" />,
  games: <Gamepad2 className="w-3.5 h-3.5" />,
  sport: <Dumbbell className="w-3.5 h-3.5" />,
  general: <Sparkles className="w-3.5 h-3.5" />,
};

export default function PostHeader({
  username,
  createdAt,
  commentCount,
  categories,
}: PostHeaderProps) {
  const parsedCategories = categories
    .flatMap((c) => c.split(",").map((cat) => cat.trim().toLowerCase()))
    .filter((cat) => cat.length > 0);

  const uniqueCategories = [...new Set(parsedCategories)];

  return (
    <div className="flex p-4 flex-col justify-between">
      <div className="flex justify-between">
        <p className="text-white/80 font-semibold text-md">{username}</p>

        {commentCount > 0 && (
          <p className="text-sm text-white/60 mt-1">💬 {commentCount} comments</p>
        )}

        <span className="text-sm text-white/50 whitespace-nowrap mt-1.5">
          {formatTimestamp(createdAt)}
        </span>
      </div>
      <div>
        <div className="flex gap-3 mt-1 text-white/60">
          {uniqueCategories.map((cat) => (
            <span
              key={cat}
              title={cat}
            >
              {categoryIcons[cat] || categoryIcons["general"]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
