import { Music, Paintbrush, Gamepad2, Dumbbell, Sparkles } from "lucide-react";
import { ReactNode } from "react";

interface CategoriesProps {
  selectedCategories: string[];
  onCategoryChange: (category: string) => void;
}

const VALID_CATEGORIES: { label: string; icon: ReactNode }[] = [
  { label: "music", icon: <Music className="w-4 h-4" /> },
  { label: "art", icon: <Paintbrush className="w-4 h-4" /> },
  { label: "games", icon: <Gamepad2 className="w-4 h-4" /> },
  { label: "sport", icon: <Dumbbell className="w-4 h-4" /> },
  { label: "general", icon: <Sparkles className="w-4 h-4" /> },
];

const Categories = ({
  selectedCategories,
  onCategoryChange,
}: CategoriesProps) => {
  return (
    <div className="relative mb-6">
      <p className="block text-sm font-medium text-[var(--text)]">Categories</p>
      <span className="flex h-px bg-gradient-to-r from-transparent my-2 via-[var(--text)]/40 to-transparent" />
      <div className="flex flex-wrap gap-2 justify-center">
        {VALID_CATEGORIES.map(({ label, icon }) => {
          const isSelected = selectedCategories.includes(label);
          return (
            <button
              key={label}
              onClick={() => onCategoryChange(label)}
              className={`
                px-3 py-1.5 text-sm font-medium transition-all duration-200 
                capitalize flex items-center gap-2
                hover:scale-110 cursor-pointer
                ${isSelected
                  ? `scale-110 text-[var(--neon-color)]`
                  : `text-[var(--text)]`
                }
              `}
            >
              {icon}
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
