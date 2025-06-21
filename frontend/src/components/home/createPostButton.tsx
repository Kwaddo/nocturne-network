import { FC, useEffect, useState } from "react";

interface CreatePostButtonProps {
  onClick: () => void;
}

const CreatePostButton: FC<CreatePostButtonProps> = ({ onClick }) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      className="fixed bottom-18 left-1/2 z-50"
      style={{
        transform: `translateX(-50%) translateY(${scrollY * 0.1}px)`,
        transition: "transform 0.1s ease-out",
      }}
    >
      <button
        onClick={onClick}
        className="bg-[#00527A] text-white w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg hover:bg-blue-700 hover:scale-105 transition-all duration-300 group relative overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            transform: `translateY(${scrollY * -0.05}px)`,
          }}
        />

        <span
          className="text-3xl font-bold relative z-10 group-hover:rotate-90 transition-transform duration-300"
          style={{
            transform: `translateY(${scrollY * -0.02}px)`,
          }}
        >
          +
        </span>

        <div
          className="absolute inset-0 opacity-20"
          style={{
            transform: `translateY(${scrollY * 0.03}px) rotate(${
              scrollY * 0.1
            }deg)`,
          }}
        >
          <div className="absolute top-2 left-2 w-1 h-1 bg-white rounded-full animate-pulse" />
          <div className="absolute top-4 right-3 w-1 h-1 bg-white rounded-full animate-pulse delay-100" />
          <div className="absolute bottom-3 left-4 w-1 h-1 bg-white rounded-full animate-pulse delay-200" />
        </div>
      </button>
    </div>
  );
};

export default CreatePostButton;
