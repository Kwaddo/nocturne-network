import { FC } from "react";

interface CategoriesProps {
  selectedCategories: string[];
  onCategoryChange: (category: string) => void;
}

const VALID_CATEGORIES = ["music", "art", "games", "sport", "general"];

const Categories: FC<CategoriesProps> = ({
  selectedCategories,
  onCategoryChange,
}) => {
  return (
    <div className="mb-6">
      <p className="block text-sm font-medium text-white mb-3">Categories</p>
      <div className="flex flex-wrap gap-2 justify-center">
        {VALID_CATEGORIES.map((category) => {
          const isSelected = selectedCategories.includes(category);
          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`
                px-2.5 py-1.5 rounded-full text-sm font-small transition-all duration-200 
                border-2 capitalize cursor-pointer hover:scale-110
                ${
                  isSelected
                    ? `bg-gray-700 hover:bg-gray-600 text-gray-300 border-gray-600 hover:border-gray-500 scale-110`
                    : `text-white shadow-lg`
                }
              `}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
