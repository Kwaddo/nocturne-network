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
    <div className="mb-6">
      <p className="block text-sm font-medium text-[var(--text)] mb-3">Categories</p>
      <div className="flex flex-wrap gap-2 justify-center">
        {VALID_CATEGORIES.map(({ label, icon }) => {
          const isSelected = selectedCategories.includes(label);
          return (
            <button
              key={label}
              onClick={() => onCategoryChange(label)}
              className={`
                px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 
                border-2 capitalize flex items-center gap-2
                hover:scale-110 cursor-pointer
                ${
                  isSelected
                    ? `bg-[var(--gray-700)] hover:bg-[var(--placeholder-600)] text-[var(--gray-300)] border-[var(--placeholder-600)] hover:border-[var(--placeholder-500)] scale-110`
                    : `text-[var(--text)] border-[var(--text)]/20 hover:border-[var(--text)]/40`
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
