import { Plus } from "lucide-react";
interface CreatePostButtonProps {
  onClick: () => void;
}

const CreatePostButton = ({ onClick }: CreatePostButtonProps) => {
  return (
    <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-50">
      <button
        onClick={onClick}
        className="relative w-16 h-16 rounded-full bg-gradient-radial from-gray-200 via-slate-300 to-gray-400
                   border border-white/20 shadow-[0_0_30px_5px_rgba(255,255,255,0.1)] 
                   hover:shadow-[0_0_20px_5px_rgba(255,255,255,0.25)]
                   transition-all duration-500 ease-in-out
                   backdrop-blur-sm overflow-hidden group"
      >
        {/* Moon craters (simulated with shimmer pulses) */}
        <span className="absolute top-3 left-4 w-2 h-2 bg-white/20 rounded-full blur-sm animate-pulse" />
        <span className="absolute bottom-4 right-5 w-1.5 h-1.5 bg-white/10 rounded-full blur-sm animate-ping delay-200" />
        <span className="absolute bottom-2 left-3 w-1 h-1 bg-white/10 rounded-full blur-sm animate-pulse delay-500" />

        {/* Optional moon icon in center */}
        <div className="absolute inset-0 hover:cursor-pointer hover:color-white flex items-center justify-center z-10 text-gray-600 hover:text-gray-400 group-hover:rotate-180 transition-transform duration-300">
          <Plus size={25} strokeWidth={1.75} />
        </div>

        {/* Subtle glow ring around button */}
        <div className="absolute -inset-2 rounded-full bg-white/10 blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none" />
      </button>
    </div>
  );
};

export default CreatePostButton;
