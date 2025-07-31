import { Plus } from "lucide-react";

interface CreatePostButtonProps {
  onClick: () => void;
}

const CreatePostButton = ({ onClick }: CreatePostButtonProps) => {
  return (
    <div className="fixed bottom-22 left-1/2 transform -translate-x-1/2 z-50">
      <button
        onClick={onClick}
        className="relative cursor-pointer w-14 h-14 lg:h-16 lg:w-16 md:w-16 md:h-16 rounded-full bg-gradient-radial from-gray-200 via-slate-300 to-[var(--text)]
                   border border-[var(--text)]/20 shadow-[0_0_30px_5px_var(--create-button-norm)] 
                   hover:shadow-[0_0_20px_5px_var(--create-button-hover)]
                   transition-all duration-500 ease-in-out
                   backdrop-blur-sm overflow-hidden group"
      >
        <span className="absolute top-3 left-4 w-2 h-2 bg-[var(--text)]/20 rounded-full blur-sm animate-pulse delay-[200ms]" />
        <span className="absolute bottom-4 right-5 w-1.5 h-1.5 bg-[var(--text)]/10 rounded-full blur-sm animate-ping delay-[300ms]" />
        <span className="absolute bottom-2 left-3 w-1 h-1 bg-[var(--text)]/10 rounded-full blur-sm animate-pulse delay-[500ms]" />

        <div className="absolute inset-0 flex items-center justify-center z-10 text-[var(--create-button-text)] hover:text-[var(--text)] group-hover:rotate-180 transition-transform duration-300 delay-[50ms]">
          <Plus size={25} strokeWidth={1.75} />
        </div>

        <div className="absolute -inset-2 rounded-full bg-[var(--text)]/10 blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300 delay-[200ms] pointer-events-none" />
      </button>
    </div>
  );
};

export default CreatePostButton;
